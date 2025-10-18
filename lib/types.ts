export interface Product {
  id: string
  name: string
  description: string
  price_in_cents: number
  image_url: string | null
  stock: number
  category: string | null
  color: string | null
  best_selling_count: number
  created_at: string
  updated_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface DeliveryRoute {
  id: string
  route_name: string
  description: string | null
  price_in_kobo: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  customer_email: string
  customer_name: string
  customer_phone: string | null
  delivery_address: string
  delivery_city: string
  delivery_postal_code: string
  total_amount: number
  delivery_fee: number
  delivery_route_id: string | null
  status: string
  created_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  quantity: number
  price_at_purchase: number
}
