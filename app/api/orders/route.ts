import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      deliveryCity,
      deliveryPostalCode,
      totalAmount,
      deliveryFee,
      deliveryRouteId,
      items,
    } = body

    const supabase = await createClient()

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        delivery_city: deliveryCity,
        delivery_postal_code: deliveryPostalCode,
        total_amount: totalAmount,
        delivery_fee: deliveryFee,
        delivery_route_id: deliveryRouteId,
        status: "pending",
      })
      .select()
      .single()

    if (orderError) {
      console.error("[v0] Order creation error:", orderError)
      throw orderError
    }

    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.productId,
      product_name: item.productName,
      quantity: item.quantity,
      price_at_purchase: item.priceAtPurchase,
    }))

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

    if (itemsError) {
      console.error("[v0] Order items creation error:", itemsError)
      // Rollback: delete the order if items insertion fails
      await supabase.from("orders").delete().eq("id", order.id)
      throw itemsError
    }

    return NextResponse.json({ orderId: order.id }, { status: 201 })
  } catch (error: any) {
    console.error("[v0] Order API error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
