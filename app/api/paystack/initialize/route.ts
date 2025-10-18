import { type NextRequest, NextResponse } from "next/server"

/**
 * Paystack Payment Initialization API Route
 *
 * This endpoint initializes a payment transaction with Paystack.
 * It validates environment variables, creates a transaction, and returns
 * an authorization URL that the user will be redirected to for payment.
 *
 * Flow:
 * 1. Validate required environment variables (PAYSTACK_SECRET_KEY, NEXT_PUBLIC_BASE_URL)
 * 2. Prepare payment data (email, amount in kobo, callback URL)
 * 3. Call Paystack's transaction/initialize endpoint
 * 4. Return authorization URL for redirect
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body containing payment details
    const body = await request.json()
    const { email, amount, orderId } = body

    console.log("[v0] 🚀 Starting Paystack payment initialization")
    console.log("[v0] 📧 Customer email:", email)
    console.log("[v0] 💰 Amount (in kobo):", amount)
    console.log("[v0] 📦 Order ID:", orderId)

    // STEP 1: Validate environment variables
    // These are required for Paystack API authentication and callback URL
    if (!process.env.PAYSTACK_SECRET_KEY) {
      console.error("[v0] ❌ PAYSTACK_SECRET_KEY environment variable is not set")
      return NextResponse.json({ error: "Payment gateway not configured. Please contact support." }, { status: 500 })
    }

    let baseUrl = process.env.NEXT_PUBLIC_BASE_URL

    // Check if baseUrl is not set or is a Supabase URL
    if (!baseUrl || baseUrl.includes("supabase.co")) {
      // Use the request origin as fallback
      const origin = request.headers.get("origin") || request.headers.get("referer")
      if (origin) {
        baseUrl = new URL(origin).origin
        console.log("[v0] ⚠️ Using request origin as base URL:", baseUrl)
      } else {
        console.error("[v0] ❌ Could not determine base URL")
        return NextResponse.json({ error: "Base URL not configured. Please contact support." }, { status: 500 })
      }
    }

    console.log("[v0] ✅ Environment variables validated")

    // STEP 2: Construct callback URL
    // After payment, Paystack will redirect the user to this URL with payment reference
    const callbackUrl = `${baseUrl}/payment/verify?reference=${orderId}`
    console.log("[v0] 🔗 Callback URL:", callbackUrl)

    // STEP 3: Prepare Paystack API payload
    // Amount must be in kobo (smallest currency unit for NGN)
    // For example: ₦100 = 10000 kobo
    const paystackPayload = {
      email,
      amount: amount, // Already in kobo from checkout
      currency: "NGN",
      reference: orderId, // Use order ID as payment reference for tracking
      callback_url: callbackUrl,
    }

    console.log("[v0] 📤 Sending request to Paystack API")
    console.log("[v0] Payload:", JSON.stringify(paystackPayload, null, 2))

    // STEP 4: Call Paystack transaction initialization endpoint
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paystackPayload),
    })

    const data = await response.json()
    console.log("[v0] 📥 Paystack API response:", JSON.stringify(data, null, 2))

    // STEP 5: Check if initialization was successful
    if (!data.status) {
      console.error("[v0] ❌ Paystack API returned error:", data.message)
      throw new Error(data.message || "Failed to initialize payment")
    }

    // STEP 6: Extract authorization URL from response
    const authorizationUrl = data.data.authorization_url
    const reference = data.data.reference

    console.log("[v0] ✅ Payment initialized successfully")
    console.log("[v0] 🔐 Authorization URL:", authorizationUrl)
    console.log("[v0] 🎫 Payment reference:", reference)

    // Return the authorization URL to the client for redirect
    return NextResponse.json({
      authorizationUrl,
      reference,
    })
  } catch (error: any) {
    console.error("[v0] ❌ Payment initialization error:", error.message)
    console.error("[v0] Stack trace:", error.stack)
    return NextResponse.json({ error: error.message || "Failed to initialize payment" }, { status: 500 })
  }
}
