import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json()

    const supabase = await createClient()

    const { error } = await supabase.from("orders").update({ status: "completed" }).eq("id", orderId)

    if (error) {
      console.error("Order completion error:", error)
      return NextResponse.json({ error: "Failed to complete order" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Order completion API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
