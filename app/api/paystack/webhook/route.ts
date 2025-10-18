import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import crypto from "crypto"

/**
 * Paystack Webhook Handler
 *
 * This endpoint receives payment notifications directly from Paystack's servers.
 * It's more reliable than redirect callbacks because it works even if users close their browser.
 *
 * Paystack will send a POST request to this endpoint when payment events occur.
 */
export async function POST(request: NextRequest) {
  console.log("[v0] 🔔 Paystack webhook received")

  try {
    // Step 1: Verify the webhook signature to ensure it's from Paystack
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY
    if (!paystackSecretKey) {
      console.error("[v0] ❌ PAYSTACK_SECRET_KEY not configured")
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    // Get the signature from Paystack headers
    const signature = request.headers.get("x-paystack-signature")
    if (!signature) {
      console.error("[v0] ❌ No signature in webhook request")
      return NextResponse.json({ error: "Invalid webhook request" }, { status: 400 })
    }

    // Get the raw body to verify signature
    const body = await request.text()
    console.log("[v0] 📦 Webhook body received")

    // Verify the signature using HMAC SHA512
    const hash = crypto.createHmac("sha512", paystackSecretKey).update(body).digest("hex")

    if (hash !== signature) {
      console.error("[v0] ❌ Invalid webhook signature")
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    console.log("[v0] ✅ Webhook signature verified")

    // Step 2: Parse the webhook data
    const event = JSON.parse(body)
    console.log("[v0] 📋 Event type:", event.event)

    // Step 3: Handle the charge.success event (payment completed)
    if (event.event === "charge.success") {
      const { reference, status, amount } = event.data
      console.log("[v0] 💳 Payment successful")
      console.log("[v0] 📝 Reference:", reference)
      console.log("[v0] 💰 Amount:", amount)
      console.log("[v0] ✅ Status:", status)

      // Step 4: Update the order in Supabase
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

      if (!supabaseUrl || !supabaseKey) {
        console.error("[v0] ❌ Supabase credentials not configured")
        return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
      }

      const supabase = createClient(supabaseUrl, supabaseKey)

      // Update order status to completed
      const { data: order, error: updateError } = await supabase
        .from("orders")
        .update({
          status: "completed",
          payment_reference: reference,
          updated_at: new Date().toISOString(),
        })
        .eq("id", reference)
        .select()
        .single()

      if (updateError) {
        console.error("[v0] ❌ Failed to update order:", updateError)
        return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
      }

      console.log("[v0] ✅ Order updated successfully:", order.id)
      console.log("[v0] 📧 Customer email:", order.customer_email)

      // TODO: Send confirmation email to customer
      // You can add email sending logic here using a service like Resend

      return NextResponse.json({
        success: true,
        message: "Webhook processed successfully",
      })
    }

    // Handle other event types if needed
    console.log("[v0] ℹ️ Event type not handled:", event.event)
    return NextResponse.json({
      success: true,
      message: "Event received",
    })
  } catch (error) {
    console.error("[v0] ❌ Webhook processing error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
