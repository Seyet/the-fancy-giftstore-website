"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { DeliveryRoute } from "@/lib/types"

interface DeliveryRouteFormProps {
  route?: DeliveryRoute
}

export function DeliveryRouteForm({ route }: DeliveryRouteFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    routeName: route?.route_name || "",
    description: route?.description || "",
    priceInNaira: route ? (route.price_in_kobo / 100).toString() : "",
    isActive: route?.is_active ?? true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const priceInKobo = Math.round(Number.parseFloat(formData.priceInNaira) * 100)

      const url = route ? `/api/delivery-routes/${route.id}` : "/api/delivery-routes"
      const method = route ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeName: formData.routeName,
          description: formData.description,
          priceInKobo,
          isActive: formData.isActive,
        }),
      })

      if (!response.ok) throw new Error("Failed to save delivery route")

      toast({
        title: "Success",
        description: `Delivery route ${route ? "updated" : "created"} successfully`,
      })

      router.push("/admin/delivery-routes")
      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save delivery route",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="routeName">Route Name</Label>
        <Input
          id="routeName"
          value={formData.routeName}
          onChange={(e) => setFormData({ ...formData, routeName: e.target.value })}
          placeholder="e.g., Lagos Mainland"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Brief description of the delivery area"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="priceInNaira">Price (₦)</Label>
        <Input
          id="priceInNaira"
          type="number"
          step="0.01"
          min="0"
          value={formData.priceInNaira}
          onChange={(e) => setFormData({ ...formData, priceInNaira: e.target.value })}
          placeholder="e.g., 1500.00"
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
        />
        <Label htmlFor="isActive">Active</Label>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            `${route ? "Update" : "Create"} Route`
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
