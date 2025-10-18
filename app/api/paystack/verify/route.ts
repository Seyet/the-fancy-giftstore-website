import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

/**
 * Paystack Payment Verification API Route
 *
 * This endpoint verifies a payment transaction with Paystack after the user
 * completes payment and is redirected back to our site.
 *
 * Flow:
 * 1. Extract payment reference from query parameters
 * 2. Call Paystack's transaction/verify endpoint
 * 3. Update order status in Supabase if payment is successful
 * 4. Return verification result as JSON
 */
export async function GET(request: NextRequest) {
  try {
    // STEP 1: Extract payment reference from URL query parameters
    const searchParams = request.nextUrl.searchParams
    const reference = searchParams.get("reference")

    console.log("[v0] 🔍 Starting payment verification")
    console.log("[v0] 🎫 Payment reference:", reference)

    if (!reference) {
      console.error("[v0] ❌ No payment reference provided")
      return NextResponse.json({ verified: false, error: "No payment reference provided" }, { status: 400 })
    }

    // STEP 2: Validate Paystack secret key
    if (!process.env.PAYSTACK_SECRET_KEY) {
      console.error("[v0] ❌ PAYSTACK_SECRET_KEY not configured")
      return NextResponse.json({ verified: false, error: "Payment gateway not configured" }, { status: 500 })
    }

    console.log("[v0] 📤 Calling Paystack verification endpoint")

    // STEP 3: Verify transaction with Paystack
    // This confirms that the payment was actually completed
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()
    console.log("[v0] 📥 Paystack verification response:", JSON.stringify(data, null, 2))

    // STEP 4: Check verification status
    if (!data.status) {
      console.error("[v0] ❌ Paystack API returned error:", data.message)
      return NextResponse.json({ verified: false, error: data.message || "Verification failed" }, { status: 400 })
    }

    // Check if payment was successful
    const paymentStatus = data.data.status
    console.log("[v0] 💳 Payment status:", paymentStatus)

    if (paymentStatus !== "success") {
      console.error("[v0] ❌ Payment was not successful. Status:", paymentStatus)
      return NextResponse.json({ verified: false, error: `Payment ${paymentStatus}` }, { status: 400 })
    }

    // STEP 5: Payment successful - Update order in database
    console.log("[v0] ✅ Payment verified successfully")
    console.log("[v0] 💰 Amount paid:", data.data.amount / 100, "NGN")
    console.log("[v0] 📧 Customer email:", data.data.customer.email)

    try {
      const supabase = await createClient()

      console.log("[v0] 💾 Updating order status in database")

      const { error: updateError } = await supabase
        .from("orders")
        .update({
          status: "processing",
          payment_reference: reference,
          updated_at: new Date().toISOString(),
        })
        .eq("id", reference)

      if (updateError) {
        console.error("[v0] ⚠️ Failed to update order in database:", updateError)
        return NextResponse.json(
          {
            verified: true,
            warning: "Payment successful but order update failed",
            orderId: reference,
            amount: data.data.amount,
            customer: data.data.customer,
          },
          { status: 200 },
        )
      }

      console.log("[v0] ✅ Order status updated to 'processing'")

      // STEP 6: Return success response
      return NextResponse.json({
        verified: true,
        orderId: reference,
        amount: data.data.amount,
        customer: data.data.customer,
        message: "Payment verified and order update successfully",
      })
    } catch (dbError: any) {
      console.error("[v0] ⚠️ Database error:", dbError)
      return NextResponse.json(
        {
          verified: true,
          warning: "Payment successful but database error occurred",
          orderId: reference,
          error: dbError.message,
        },
        { status: 200 },
      )
    }
  } catch (error: any) {
    console.error("[v0] ❌ Payment verification error:", error.message)
    console.error("[v0] Stack trace:", error.stack)
    return NextResponse.json({ verified: false, error: error.message || "Verification failed" }, { status: 500 })
  }
}
