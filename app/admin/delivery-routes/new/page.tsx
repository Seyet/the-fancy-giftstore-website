import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DeliveryRouteForm } from "@/components/delivery-route-form"

export default function NewDeliveryRoutePage() {
  return (
    <div className="container py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Add Delivery Route</h1>

      <Card>
        <CardHeader>
          <CardTitle>Route Details</CardTitle>
          <CardDescription>Create a new delivery route</CardDescription>
        </CardHeader>
        <CardContent>
          <DeliveryRouteForm />
        </CardContent>
      </Card>
    </div>
  )
}
