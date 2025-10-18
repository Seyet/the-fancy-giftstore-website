import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { orderId, status } = await request.json()

    console.log("[v0] 📝 Updating order status")
    console.log("[v0] 📦 Order ID:", orderId)
    console.log("[v0] 🏷️ New status:", status)

    if (!orderId || !status) {
      console.error("[v0] ❌ Missing orderId or status")
      return NextResponse.json({ error: "Order ID and status are required" }, { status: 400 })
    }

    const supabase = await createClient()

    console.log("[v0] 💾 Updating in database...")
    const { data, error } = await supabase
      .from("orders")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .select()
      .single()

    if (error) {
      console.error("[v0] ❌ Status update error:", error)
      console.error("[v0] Error details:", JSON.stringify(error, null, 2))
      return NextResponse.json({ error: error.message || "Failed to update status" }, { status: 500 })
    }

    console.log("[v0] ✅ Status updated successfully")
    console.log("[v0] 📋 Updated order:", data)

    return NextResponse.json({ success: true, order: data })
  } catch (error: any) {
    console.error("[v0] ❌ Status update API error:", error)
    console.error("[v0] Stack trace:", error.stack)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
