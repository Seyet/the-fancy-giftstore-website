"use client"

import { Suspense, useCallback, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useCart } from "@/lib/cart-context"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function PaymentContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { clearCart } = useCart()
  const clientSecret = searchParams.get("clientSecret")
  const orderId = searchParams.get("orderId")

  useEffect(() => {
    if (!clientSecret || !orderId) {
      router.push("/cart")
    }
  }, [clientSecret, orderId, router])

  const fetchClientSecret = useCallback(async () => {
    return clientSecret || ""
  }, [clientSecret])

  if (!clientSecret || !orderId) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <EmbeddedCheckoutProvider
              stripe={stripePromise}
              options={{
                clientSecret,
                onComplete: async () => {
                  // Update order status
                  await fetch("/api/orders/complete", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ orderId }),
                  })

                  clearCart()
                  router.push(`/orders/${orderId}`)
                },
              }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-12">
          <Card className="max-w-md mx-auto">
            <CardContent className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </CardContent>
          </Card>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  )
}
