import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    console.log("[v0] 🔄 Starting product update")

    const { id } = await context.params // ✅ await params in Next.js 15+
    console.log("[v0] 📦 Product ID:", id)

    const body = await request.json()
    console.log("[v0] 📝 Update payload:", body)

    const { name, description, price_in_cents, stock, category, image_url, color, additional_images } = body

    const supabase = await createAdminClient()

    console.log("[v0] 🔍 Updating product in database...")

    const { data, error } = await supabase
      .from("products")
      .update({
        name,
        description,
        price_in_cents,
        stock,
        category,
        image_url,
        color,
      })
      .eq("id", id)
      .select("*")

    if (error) {
      console.error("[v0] ❌ Product update error:", error)
      return NextResponse.json({ error: "Failed to update product", details: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      console.warn("[v0] ⚠️ No product found for ID:", id)
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const product = data[0]
    console.log("[v0] ✅ Product updated successfully:", product)

    if (additional_images && additional_images.length > 0) {
      console.log("[v0] 🖼️ Updating additional images...")

      await supabase.from("product_images").delete().eq("product_id", id)

      const imageRecords = additional_images.map((url: string, index: number) => ({
        product_id: id,
        image_url: url,
        display_order: index + 1,
      }))

      const { error: imagesError } = await supabase.from("product_images").insert(imageRecords)

      if (imagesError) {
        console.error("[v0] ⚠️ Error updating product images:", imagesError)
      } else {
        console.log("[v0] ✅ Additional images updated successfully")
      }
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error("[v0] ❌ Product update API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    console.log("[v0] 🗑️ Starting product deletion")

    const { id } = await context.params // ✅ await params
    console.log("[v0] 📦 Product ID to delete:", id)

    const supabase = await createAdminClient()

    console.log("[v0] 🔍 Deleting product from database...")
    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .select("*") // helps confirm deletion

    if (error) {
      console.error("[v0] ❌ Product deletion error:", error)
      return NextResponse.json({ error: "Failed to delete product", details: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      console.warn("[v0] ⚠️ Product not found for deletion:", id)
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    console.log("[v0] ✅ Product deleted successfully")
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] ❌ Product deletion API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
