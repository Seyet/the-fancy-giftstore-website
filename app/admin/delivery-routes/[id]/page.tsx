import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DeliveryRouteForm } from "@/components/delivery-route-form"
import { notFound, redirect } from "next/navigation"

export default async function EditDeliveryRoutePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (id === "new") {
    redirect("/admin/delivery-routes/new")
  }

  const supabase = await createClient()

  const { data: route } = await supabase.from("delivery_routes").select("*").eq("id", id).single()

  if (!route) {
    notFound()
  }

  return (
    <div className="container py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Edit Delivery Route</h1>

      <Card>
        <CardHeader>
          <CardTitle>Route Details</CardTitle>
          <CardDescription>Update delivery route information</CardDescription>
        </CardHeader>
        <CardContent>
          <DeliveryRouteForm route={route} />
        </CardContent>
      </Card>
    </div>
  )
}
