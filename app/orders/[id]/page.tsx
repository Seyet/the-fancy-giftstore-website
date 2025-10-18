import { createClient } from "@/lib/supabase/server"
import type { Order, OrderItem } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Package, MapPin, Mail, Phone, Calendar, CreditCard } from "lucide-react"
import { notFound } from "next/navigation"
import { formatNaira } from "@/lib/format-currency"

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const supabase = await createClient()

  // ✅ Fetch order details
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single()

  if (orderError || !order) {
    console.error("Error fetching order:", orderError)
    notFound()
  }

  // ✅ Fetch items belonging to that order
  const { data: orderItems, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id)

  if (itemsError) {
    console.error("Error fetching order items:", itemsError)
  }

  const items = (orderItems as OrderItem[]) || []
  const orderData = order as Order

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
      case "delivered":
        return "default"
      case "pending":
        return "secondary"
      case "processing":
      case "shipped":
        return "outline"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const subtotal = orderData.total_amount - orderData.delivery_fee

  return (
    <div className="container py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">
            Order #{orderData.id.slice(0, 8).toUpperCase()}
          </h1>
          <Badge variant={getStatusColor(orderData.status)} className="text-sm">
            {orderData.status.toUpperCase()}
          </Badge>
        </div>
        <p className="text-muted-foreground flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Placed on {formatDate(orderData.created_at)}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT SIDE: Order + Delivery + Contact */}
        <div className="lg:col-span-2 space-y-6">
          {/* 🛍 Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {formatNaira(item.price_at_purchase * item.quantity)}
                      </p>
                    </div>
                    {index !== items.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 📦 Delivery Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="font-medium">{orderData.customer_name}</p>
                <p className="text-sm text-muted-foreground">
                  {orderData.delivery_address}
                </p>
                <p className="text-sm text-muted-foreground">
                  {orderData.delivery_city}, {orderData.delivery_postal_code}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 📞 Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{orderData.customer_email}</span>
                </div>
                {orderData.customer_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{orderData.customer_phone}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT SIDE: Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>{formatNaira(orderData.delivery_fee)}</span>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatNaira(orderData.total_amount)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
