import { createClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { ProductTable } from "@/components/product-table"
import { formatNaira } from "@/lib/format-currency"

export default async function AdminProductsPage() {
  const supabase = await createClient()

  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching products:", error)
  }

  const productList = (products as Product[]) || []

  const formattedProductList = productList.map((product) => ({
    ...product,
    formatted_price: formatNaira(product.price_in_cents),
  }))

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Product Management</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({formattedProductList.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductTable products={formattedProductList} />
        </CardContent>
      </Card>
    </div>
  )
}
