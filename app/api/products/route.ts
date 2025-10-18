import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] 🆕 Starting product creation")

    const body = await request.json()
    console.log("[v0] 📝 Product data:", body)

    const { name, description, price_in_cents, stock, category, image_url, color, additional_images } = body

    const supabase = await createAdminClient() // ✅ Use service role key here

    console.log("[v0] 💾 Inserting product into database...")
    const { data: product, error } = await supabase
      .from("products")
      .insert({
        name,
        description,
        price_in_cents,
        stock,
        category,
        image_url,
        color,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] ❌ Product creation error:", error)
      return NextResponse.json({ error: "Failed to create product", details: error.message }, { status: 500 })
    }

    console.log("[v0] ✅ Product created successfully:", product)

    if (additional_images && additional_images.length > 0 && product) {
      console.log("[v0] 🖼️ Adding", additional_images.length, "additional images...")
      const imageRecords = additional_images.map((url: string, index: number) => ({
        product_id: product.id,
        image_url: url,
        display_order: index + 1,
      }))

      const { error: imagesError } = await supabase.from("product_images").insert(imageRecords)

      if (imagesError) {
        console.error("[v0] ⚠️ Error inserting product images:", imagesError)
      } else {
        console.log("[v0] ✅ Additional images added successfully")
      }
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error("[v0] ❌ Product API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
