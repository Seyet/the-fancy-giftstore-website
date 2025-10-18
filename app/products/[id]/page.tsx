import { createClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/types"
import { notFound } from "next/navigation"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Package, Palette } from "lucide-react"
import { formatNaira } from "@/lib/format-currency"
import { AddToCartButton } from "@/components/add-to-cart-button"

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: product, error } = await supabase.from("products").select("*").eq("id", id).single()

  if (error || !product) {
    notFound()
  }

  const productData = product as Product

  return (
    <div className="container py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
            <Image
              src={productData.image_url || "/placeholder.svg?height=600&width=600"}
              alt={productData.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          {/* Additional images can be displayed here if available */}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{productData.name}</h1>
            {productData.category && (
              <Badge variant="outline" className="mb-4">
                {productData.category}
              </Badge>
            )}
            <p className="text-4xl font-bold text-primary">{formatNaira(productData.price_in_cents)}</p>
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-muted-foreground leading-relaxed">{productData.description}</p>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">
                <span className="font-medium">Stock:</span>{" "}
                {productData.stock > 0 ? (
                  <span className={productData.stock <= 10 ? "text-orange-600" : "text-green-600"}>
                    {productData.stock} available
                  </span>
                ) : (
                  <span className="text-destructive">Out of stock</span>
                )}
              </span>
            </div>

            {productData.color && (
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm">
                  <span className="font-medium">Color:</span> {productData.color}
                </span>
              </div>
            )}
          </div>

          <Separator />

          <AddToCartButton product={productData} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Delivery Information</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Delivery fees vary by location and will be calculated at checkout. We deliver to all major cities in
                Nigeria.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
