import { createClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/types"
import { ProductCard } from "@/components/product-card"
import { ProductFilters } from "@/components/product-filters"

interface PageProps {
  searchParams: Promise<{ sort?: string }>
}

export default async function HomePage({ searchParams }: PageProps) {
  const supabase = await createClient()
  const params = await searchParams
  const sortBy = params.sort || "date"

  let query = supabase.from("products").select("*")

  switch (sortBy) {
    case "price-low":
      query = query.order("price_in_cents", { ascending: true })
      break
    case "price-high":
      query = query.order("price_in_cents", { ascending: false })
      break
    case "best-selling":
      query = query.order("best_selling_count", { ascending: false })
      break
    case "date":
    default:
      query = query.order("created_at", { ascending: false })
      break
  }

  const { data: products, error } = await query

  if (error) {
    console.error("Error fetching products:", error)
  }

  const productList = (products as Product[]) || []

  return (
    <div className="min-h-screen">
      <section className="py-12 md:py-20 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 text-balance">
              Welcome to The Fancy Gift Store
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground text-balance">
              Discover amazing gifts with fast delivery across Nigeria
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 container">
        <ProductFilters currentSort={sortBy} />

        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6">GIFTS ITEMS</h2>
          {productList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productList.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products available at the moment.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
