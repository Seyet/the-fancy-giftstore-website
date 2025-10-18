import { type NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  try {
    const { orderId, amount, customerEmail } = await request.json()

    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Order Total",
              description: `Order #${orderId.slice(0, 8)}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: customerEmail,
      metadata: {
        orderId,
      },
    })

    // Update order with Stripe session ID
    const updateResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/orders/update-session`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          stripeSessionId: session.id,
        }),
      },
    )

    return NextResponse.json({ clientSecret: session.client_secret })
  } catch (error) {
    console.error("Checkout API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
