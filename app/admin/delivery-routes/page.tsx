import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"
import { DeliveryRouteTable } from "@/components/delivery-route-table"

export default async function DeliveryRoutesPage() {
  const supabase = await createClient()

  const { data: routes } = await supabase.from("delivery_routes").select("*").order("route_name")

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Delivery Routes</h1>
          <p className="text-muted-foreground">Manage delivery routes and pricing</p>
        </div>
        <Link href="/admin/delivery-routes/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Route
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Delivery Routes</CardTitle>
          <CardDescription>View and manage delivery routes</CardDescription>
        </CardHeader>
        <CardContent>
          <DeliveryRouteTable routes={routes || []} />
        </CardContent>
      </Card>
    </div>
  )
}
