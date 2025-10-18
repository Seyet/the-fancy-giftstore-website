import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { orderId, stripeSessionId } = await request.json()

    const supabase = await createClient()

    const { error } = await supabase.from("orders").update({ stripe_session_id: stripeSessionId }).eq("id", orderId)

    if (error) {
      console.error("Session update error:", error)
      return NextResponse.json({ error: "Failed to update session" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Session update API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
