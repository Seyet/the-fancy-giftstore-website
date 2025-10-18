import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { routeName, description, priceInKobo, isActive } = body

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("delivery_routes")
      .insert({
        route_name: routeName,
        description,
        price_in_kobo: priceInKobo,
        is_active: isActive,
      })
      .select()
      .single()

    if (error) {
      console.error("Delivery route creation error:", error)
      return NextResponse.json({ error: "Failed to create delivery route" }, { status: 500 })
    }

    return NextResponse.json({ route: data })
  } catch (error) {
    console.error("Delivery route API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
