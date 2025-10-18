import { createClient } from "@/lib/supabase/server"
import type { Order, OrderItem } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Package, MapPin, Mail, Phone, Calendar, CreditCard } from "lucide-react"
import { notFound } from "next/navigation"
import { OrderStatusSelect } from "@/components/order-status-select"

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order, error: orderError } = await supabase.from("orders").select("*").eq("id", id).single()

  if (orderError || !order) {
    notFound()
  }

  const { data: orderItems, error: itemsError } = await supabase.from("order_items").select("*").eq("order_id", id)

  if (itemsError) {
    console.error("Error fetching order items:", itemsError)
  }

  const items = (orderItems as OrderItem[]) || []
  const orderData = order as Order

  // ✅ Format price in Naira
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount / 100) // divide by 100 if stored in kobo
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const subtotal = orderData.total_amount - orderData.delivery_fee

  return (
    <div className="container py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">Order #{orderData.id.slice(0, 8).toUpperCase()}</h1>
          <OrderStatusSelect orderId={orderData.id} currentStatus={orderData.status} />
        </div>
        <p className="text-muted-foreground flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Placed on {formatDate(orderData.created_at)}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                        <p className="text-sm text-muted-foreground">Product ID: {item.product_id}</p>
                      </div>
                      <p className="font-semibold">
                        {formatPrice(item.price_at_purchase * item.quantity)}
                      </p>
                    </div>
                    {item !== items[items.length - 1] && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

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
                <p className="text-sm text-muted-foreground">{orderData.delivery_address}</p>
                <p className="text-sm text-muted-foreground">
                  {orderData.delivery_city}, {orderData.delivery_postal_code}
                </p>
              </div>
            </CardContent>
          </Card>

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
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>{formatPrice(orderData.delivery_fee)}</span>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatPrice(orderData.total_amount)}</span>
              </div>
              {orderData.stripe_session_id && (
                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground">Stripe Session ID</p>
                  <p className="text-xs font-mono break-all">{orderData.stripe_session_id}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
