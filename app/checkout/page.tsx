"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useCart } from "@/lib/cart-context"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatNaira } from "@/lib/format-currency"
import type { DeliveryRoute } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart } = useCart()
  const router = useRouter()
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)
  const [deliveryRoutes, setDeliveryRoutes] = useState<DeliveryRoute[]>([])
  const [selectedRouteId, setSelectedRouteId] = useState<string>("")
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    deliveryAddress: "",
    deliveryCity: "",
    deliveryPostalCode: "",
  })

  useEffect(() => {
    const fetchDeliveryRoutes = async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("*")
        .eq("is_active", true)
        .order("route_name")

      if (error) {
        console.error("Error fetching delivery routes:", error)
        toast({
          title: "Error",
          description: "Failed to load delivery routes",
          variant: "destructive",
        })
      } else if (data) {
        setDeliveryRoutes(data)
        if (data.length > 0) {
          setSelectedRouteId(data[0].id)
        }
      }
    }
    fetchDeliveryRoutes()
  }, [toast])

  const selectedRoute = deliveryRoutes.find((route) => route.id === selectedRouteId)
  const deliveryFee = selectedRoute?.price_in_kobo || 0
  const subtotal = getCartTotal()
  const total = subtotal + deliveryFee

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRouteId) {
      toast({
        title: "Error",
        description: "Please select a delivery route",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    try {
      const orderPayload = {
        ...formData,
        totalAmount: total,
        deliveryFee,
        deliveryRouteId: selectedRouteId,
        items: cart.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          priceAtPurchase: item.product.price_in_cents,
        })),
      }

      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      })

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json()
        throw new Error(errorData.error || "Failed to create order")
      }

      const { orderId } = await orderResponse.json()

      const paystackResponse = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.customerEmail,
          amount: total,
          orderId,
        }),
      })

      const responseText = await paystackResponse.text()
      if (!paystackResponse.ok) {
        let errorMessage = "Failed to initialize payment"
        try {
          const errorData = JSON.parse(responseText)
          errorMessage = errorData.error || errorMessage
        } catch {}
        throw new Error(errorMessage)
      }

      const paystackData = JSON.parse(responseText)
      const { authorizationUrl } = paystackData
      if (!authorizationUrl || !authorizationUrl.startsWith("http")) {
        throw new Error("Invalid payment URL received. Please try again.")
      }

      clearCart()
      window.location.href = authorizationUrl
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process checkout. Please try again.",
        variant: "destructive",
      })
      setIsProcessing(false)
    }
  }

 // redirect if cart is empty — client-safe
useEffect(() => {
  if (cart.length === 0) {
    router.push("/cart")
  }
}, [cart, router])

if (cart.length === 0) {
  return null
}
  

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Info */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
              <CardDescription>Enter your delivery details</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Full Name</Label>
                    <Input id="customerName" name="customerName" value={formData.customerName} onChange={handleInputChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerEmail">Email</Label>
                    <Input id="customerEmail" name="customerEmail" type="email" value={formData.customerEmail} onChange={handleInputChange} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input id="customerPhone" name="customerPhone" type="tel" value={formData.customerPhone} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryAddress">Street Address</Label>
                  <Input id="deliveryAddress" name="deliveryAddress" value={formData.deliveryAddress} onChange={handleInputChange} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="deliveryCity">City</Label>
                    <Input id="deliveryCity" name="deliveryCity" value={formData.deliveryCity} onChange={handleInputChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliveryPostalCode">Postal Code</Label>
                    <Input id="deliveryPostalCode" name="deliveryPostalCode" value={formData.deliveryPostalCode} onChange={handleInputChange} />
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Delivery Routes */}
          <Card>
            <CardHeader>
              <CardTitle>Select Delivery Route</CardTitle>
              <CardDescription>Choose your delivery location</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedRouteId} onValueChange={setSelectedRouteId}>
                <div className="space-y-3">
                  {deliveryRoutes.map((route) => (
                    <div key={route.id} className="flex items-center space-x-3 border rounded-lg p-4">
                      <RadioGroupItem value={route.id} id={route.id} />
                      <Label htmlFor={route.id} className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{route.route_name}</p>
                            {route.description && (
                              <p className="text-sm text-muted-foreground">{route.description}</p>
                            )}
                          </div>
                          <p className="font-semibold">{formatNaira(route.price_in_kobo)}</p>
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Continue Button moved here */}
          <div className="pt-4">
            <Button
              onClick={handleSubmit}
              className="w-full"
              size="lg"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                </>
              ) : (
                "Continue to Payment"
              )}
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.product.name} x {item.quantity}
                    </span>
                    <span>{formatNaira(item.product.price_in_cents * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Delivery Fee {selectedRoute && `(${selectedRoute.route_name})`}
                  </span>
                  <span>{formatNaira(deliveryFee)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2">
                  <span>Total</span>
                  <span>{formatNaira(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
