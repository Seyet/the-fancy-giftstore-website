"use client"

import Link from "next/link"
import { ShoppingCart, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/lib/cart-context"

export function Header() {
  const { getCartCount } = useCart()
  const cartCount = getCartCount()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg hover:text-primary transition-colors">
          <Gift className="h-6 w-6 text-primary" />
          <span>The Fancy Gift Store</span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium transition-colors hover:text-primary">
            Products
          </Link>
          <Link href="/orders" className="text-sm font-medium transition-colors hover:text-secondary">
            My Orders
          </Link>
          <Link href="/cart">
            <Button variant="outline" size="sm" className="relative bg-transparent hover:bg-primary/10">
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <Badge
                  variant="secondary"
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}
