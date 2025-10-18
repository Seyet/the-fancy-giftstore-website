import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = Number.parseInt(searchParams.get("days") || "30")

    const supabase = await createClient()

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Fetch orders within date range
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .gte("created_at", startDate.toISOString())
      .lte("created_at", endDate.toISOString())

    if (error) {
      console.error("Error fetching orders:", error)
      return NextResponse.json({ error: "Failed to fetch sales data" }, { status: 500 })
    }

    // Calculate summary statistics
    const totalRevenue = orders?.reduce((sum, order) => sum + order.total_amount, 0) || 0
    const totalOrders = orders?.length || 0
    const totalItems = orders?.reduce((sum, order) => sum + (order.order_items?.length || 0), 0) || 0
    const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

    return NextResponse.json({
      totalRevenue,
      totalOrders,
      totalItems,
      avgOrderValue,
    })
  } catch (error) {
    console.error("Error in sales summary:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
