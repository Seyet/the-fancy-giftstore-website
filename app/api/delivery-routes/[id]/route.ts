import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { routeName, description, priceInKobo, isActive } = body

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("delivery_routes")
      .update({
        route_name: routeName,
        description,
        price_in_kobo: priceInKobo,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Delivery route update error:", error)
      return NextResponse.json({ error: "Failed to update delivery route" }, { status: 500 })
    }

    return NextResponse.json({ route: data })
  } catch (error) {
    console.error("Delivery route API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { error } = await supabase.from("delivery_routes").delete().eq("id", id)

    if (error) {
      console.error("Delivery route deletion error:", error)
      return NextResponse.json({ error: "Failed to delete delivery route" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delivery route API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
