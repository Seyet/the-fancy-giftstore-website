"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2 } from "lucide-react"
import type { Product } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { formatNaira } from "@/lib/format-currency" // ✅ Import helper

interface ProductTableProps {
  products: Product[]
}

export function ProductTable({ products }: ProductTableProps) {
  const { toast } = useToast()
  const router = useRouter()

  const handleDelete = async (productId: string, productName: string) => {
    if (!confirm(`Are you sure you want to delete "${productName}"?`)) {
      return
    }

    try {
      console.log("[v0] 🗑️ Deleting product:", productId, productName)

      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      })

      console.log("[v0] 📥 Delete response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error("[v0] ❌ Delete error:", errorData)
        throw new Error(errorData.error || "Failed to delete product")
      }

      console.log("[v0] ✅ Product deleted successfully")

      toast({
        title: "Product deleted",
        description: `${productName} has been deleted successfully`,
      })

      router.refresh()
    } catch (error) {
      console.error("[v0] ❌ Error deleting product:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete product",
        variant: "destructive",
      })
    }
  }

  if (products.length === 0) {
    return <p className="text-center text-muted-foreground py-8">No products found</p>
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <div key={product.id} className="flex items-center gap-4 p-4 border rounded-lg">
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
            <Image
              src={product.image_url || "/placeholder.svg?height=64&width=64"}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            <div>
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-muted-foreground line-clamp-1">{product.description}</p>
            </div>

            {/* ✅ Now shows ₦ instead of $ */}
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="font-semibold">{formatNaira(product.price_in_cents)}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Stock</p>
              <p className="font-semibold">{product.stock}</p>
            </div>

            <div>{product.category && <Badge variant="outline">{product.category}</Badge>}</div>

            <div className="flex gap-2 justify-end">
              <Link href={`/admin/products/${product.id}`}>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDelete(product.id, product.name)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
