"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import type { DeliveryRoute } from "@/lib/types"
import { formatNaira } from "@/lib/format-currency"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface DeliveryRouteTableProps {
  routes: DeliveryRoute[]
}

export function DeliveryRouteTable({ routes }: DeliveryRouteTableProps) {
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this delivery route?")) return

    try {
      const response = await fetch(`/api/delivery-routes/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete route")

      toast({
        title: "Success",
        description: "Delivery route deleted successfully",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete delivery route",
        variant: "destructive",
      })
    }
  }

  if (routes.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No delivery routes found</p>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Route Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {routes.map((route) => (
          <TableRow key={route.id}>
            <TableCell className="font-medium">{route.route_name}</TableCell>
            <TableCell className="text-muted-foreground">{route.description || "—"}</TableCell>
            <TableCell>{formatNaira(route.price_in_kobo)}</TableCell>
            <TableCell>
              <Badge variant={route.is_active ? "default" : "secondary"}>
                {route.is_active ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Link href={`/admin/delivery-routes/${route.id}`}>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={() => handleDelete(route.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
