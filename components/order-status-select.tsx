"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface OrderStatusSelectProps {
  orderId: string
  currentStatus: string
}

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

export function OrderStatusSelect({ orderId, currentStatus }: OrderStatusSelectProps) {
  const [status, setStatus] = useState(currentStatus)
  const [isUpdating, setIsUpdating] = useState(false)
  const { toast } = useToast()

  const handleStatusChange = async (newStatus: string) => {
    if (!orderId) {
      toast({
        title: "Invalid Order",
        description: "Order ID is missing or invalid.",
        variant: "destructive",
      })
      return
    }

    setIsUpdating(true)
    console.log("[Ciphex] 🔄 Updating order:", orderId)
    console.log("[Ciphex] Current status:", status, "→ New status:", newStatus)

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const responseData = await response.json().catch(() => ({}))
      console.log("[Ciphex] 📥 API Response:", response.status, responseData)

      if (!response.ok) {
        const errorMessage =
          responseData.error || "Failed to update order status. Please try again."
        toast({
          title: "Update Failed",
          description: errorMessage,
          variant: "destructive",
        })
        console.error("[Ciphex] ❌ Update failed:", errorMessage)
        return
      }

      // ✅ Update UI immediately after success
      setStatus(newStatus)

      toast({
        title: "Order Updated",
        description: `Order status changed to "${newStatus}".`,
      })

      console.log("[Ciphex] ✅ Status updated successfully for order:", orderId)
    } catch (error: any) {
      console.error("[Ciphex] 🚨 Error updating order:", error)
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
      console.log("[Ciphex] 🏁 Update process complete for order:", orderId)
    }
  }

  return (
    <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select status" />
      </SelectTrigger>
      <SelectContent>
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
