"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"

/**
 * Payment Verification Page
 *
 * This page is where Paystack redirects users after they complete payment.
 * It verifies the payment with our backend API and shows the result to the user.
 *
 * Flow:
 * 1. User completes payment on Paystack
 * 2. Paystack redirects to this page with payment reference
 * 3. Page calls our verification API
 * 4. API verifies with Paystack and updates order
 * 5. Page shows success/failure message with navigation options
 */
export default function PaymentVerifyPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading")
  const [orderId, setOrderId] = useState<string>("")
  const [errorMessage, setErrorMessage] = useState<string>("")

  useEffect(() => {
    /**
     * Verify the payment with our backend API
     * This function is called when the component mounts
     */
    const verifyPayment = async () => {
      console.log("[v0] 🔍 Payment verification page loaded")

      // Extract payment reference from URL
      // Paystack includes this when redirecting back to our site
      const reference = searchParams.get("reference")

      console.log("[v0] 🎫 Payment reference from URL:", reference)

      if (!reference) {
        console.error("[v0] ❌ No payment reference found in URL")
        setStatus("failed")
        setErrorMessage("No payment reference found")
        return
      }

      setOrderId(reference)

      try {
        console.log("[v0] 📤 Calling verification API")

        // Call our backend API to verify the payment
        // The API will check with Paystack and update the order status
        const response = await fetch(`/api/paystack/verify?reference=${reference}`)

        console.log("[v0] 📥 Verification API response status:", response.status)

        const data = await response.json()
        console.log("[v0] 📥 Verification API response data:", data)

        if (data.verified) {
          console.log("[v0] ✅ Payment verified successfully")
          console.log("[v0] 📦 Order ID:", data.orderId)
          setStatus("success")
          setOrderId(data.orderId)

          if (data.warning) {
            console.warn("[v0] ⚠️ Warning:", data.warning)
          }
        } else {
          console.error("[v0] ❌ Payment verification failed:", data.error)
          setStatus("failed")
          setErrorMessage(data.error || "Payment verification failed")
        }
      } catch (error: any) {
        console.error("[v0] ❌ Verification error:", error.message)
        setStatus("failed")
        setErrorMessage("An error occurred while verifying payment")
      }
    }

    verifyPayment()
  }, [searchParams])

  return (
    <div className="container py-16">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              {status === "loading" && "Verifying Payment..."}
              {status === "success" && "Payment Successful!"}
              {status === "failed" && "Payment Failed"}
            </CardTitle>
            <CardDescription className="text-center">
              {status === "loading" && "Please wait while we verify your payment with Paystack"}
              {status === "success" && "Your order has been confirmed and is being processed"}
              {(status === "failed" && errorMessage) || "There was an issue verifying your payment"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            {/* Loading state - show spinner */}
            {status === "loading" && <Loader2 className="h-16 w-16 animate-spin text-primary" />}

            {/* Success state - show checkmark */}
            {status === "success" && <CheckCircle2 className="h-16 w-16 text-green-500" />}

            {/* Failed state - show error icon */}
            {status === "failed" && <XCircle className="h-16 w-16 text-destructive" />}

            {/* Navigation buttons */}
            <div className="flex flex-col gap-2 w-full">
              {status === "success" && (
                <>
                  <Button onClick={() => router.push(`/orders/${orderId}`)} className="w-full">
                    View Order Details
                  </Button>
                  <Button onClick={() => router.push("/orders")} variant="outline" className="w-full">
                    View All Orders
                  </Button>
                  <Button onClick={() => router.push("/")} variant="ghost" className="w-full">
                    Continue Shopping
                  </Button>
                </>
              )}
              {status === "failed" && (
                <>
                  <Button onClick={() => router.push("/cart")} className="w-full">
                    Return to Cart
                  </Button>
                  <Button onClick={() => router.push("/")} variant="outline" className="w-full">
                    Go to Home
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
