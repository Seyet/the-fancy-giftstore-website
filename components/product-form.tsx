"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, X, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/lib/types"

interface ProductFormProps {
  product?: Product
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product ? (product.price_in_cents / 100).toString() : "",
    stock: product?.stock.toString() || "",
    color: product?.color || "",
    imageUrl: product?.image_url || "",
  })

  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>(product?.image_url ? [product.image_url] : [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setImageFiles((prev) => [...prev, ...files])

      // Create previews for new files
      files.forEach((file) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          setImagePreviews((prev) => [...prev, reader.result as string])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      console.log("[v0] 📝 Starting product form submission")
      console.log("[v0] 📦 Product ID:", product?.id)
      console.log("[v0] 📋 Form data:", formData)

      const priceInCents = Math.round(Number.parseFloat(formData.price) * 100)
      console.log("[v0] 💰 Price in cents:", priceInCents)

      const uploadedImageUrls: string[] = []

      if (imageFiles.length > 0) {
        console.log("[v0] 🖼️ Uploading", imageFiles.length, "images...")
        for (const file of imageFiles) {
          const imageFormData = new FormData()
          imageFormData.append("file", file)

          const uploadResponse = await fetch("/api/upload", {
            method: "POST",
            body: imageFormData,
          })

          if (uploadResponse.ok) {
            const { url } = await uploadResponse.json()
            uploadedImageUrls.push(url)
            console.log("[v0] ✅ Image uploaded:", url)
          } else {
            console.error("[v0] ❌ Image upload failed:", await uploadResponse.text())
          }
        }
      }

      // Use first uploaded image as main image, or keep existing
      const mainImageUrl = uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : formData.imageUrl
      const additionalImages = uploadedImageUrls.slice(1) // Rest of the images

      const url = product ? `/api/products/${product.id}` : "/api/products"
      const method = product ? "PUT" : "POST"

      console.log("[v0] 🌐 API call:", method, url)

      const payload = {
        name: formData.name,
        description: formData.description,
        price_in_cents: priceInCents,
        stock: Number.parseInt(formData.stock),
        color: formData.color,
        category: "GIFTS ITEMS",
        image_url: mainImageUrl,
        additional_images: additionalImages,
      }

      console.log("[v0] 📤 Payload:", payload)

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      console.log("[v0] 📥 Response status:", response.status)

      // Read body once (avoid "body stream already read")
      const responseText = await response.text().catch(() => "")
      let parsed = {}
      try {
        parsed = responseText ? JSON.parse(responseText) : {}
      } catch (e) {
        parsed = { raw: responseText }
      }

      if (!response.ok) {
        console.error("[v0] ❌ API error:", parsed)
        throw new Error(parsed?.error || "Failed to save product")
      }

      const result = parsed
      console.log("[v0] ✅ Product saved successfully:", result)

      toast({
        title: "Success",
        description: `Product ${product ? "updated" : "created"} successfully`,
      })

      router.push("/admin/products")
      router.refresh()
    } catch (error) {
      console.error("[v0] ❌ Product form error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save product",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Product Name</Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          placeholder="e.g., Luxury Gift Box"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Detailed product description"
          rows={4}
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price (₦)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="e.g., 5000.00"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            value={formData.stock}
            onChange={handleInputChange}
            placeholder="e.g., 50"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="color">Color</Label>
        <Input
          id="color"
          name="color"
          value={formData.color}
          onChange={handleInputChange}
          placeholder="e.g., Red, Blue, Mixed"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="image">Product Images</Label>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Input id="image" type="file" accept="image/*" multiple onChange={handleImageChange} className="flex-1" />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => document.getElementById("image")?.click()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-4 gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative aspect-square border rounded-lg overflow-hidden">
                  <img
                    src={preview || "/placeholder.svg"}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-1 left-1 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                      Main
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Upload multiple product images. The first image will be the main product image.
        </p>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            `${product ? "Update" : "Create"} Product`
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
