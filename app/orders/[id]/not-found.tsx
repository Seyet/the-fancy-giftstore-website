import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PackageX } from "lucide-react"
import Link from "next/link"

export default function NotFound() {
  return (
    <div className="container py-12">
      <Card className="max-w-md mx-auto text-center">
        <CardHeader>
          <PackageX className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <CardTitle>Order Not Found</CardTitle>
          <CardDescription>The order you're looking for doesn't exist or has been removed</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/orders">
            <Button>View All Orders</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
