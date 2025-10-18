import { NextResponse } from "next/server"
import { createAdminClient } from "@/utils/supabase/server"

export async function PATCH(request, context) {
  const { params } = context
  const { id } = params
  const cleanId = id?.trim()

  try {
    const updates = await request.json()
    console.log("[v0] 📝 Updating order:", cleanId)
    console.log("[v0] 📋 Updates:", updates)

    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("orders")
      .update(updates)
      .eq("id", cleanId)
      .select()

    if (error) throw error
    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    console.log("[v0] ✅ Order updated:", data)
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] ❌ PATCH error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
