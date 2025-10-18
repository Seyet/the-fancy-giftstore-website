-- Add delivery_route_id column to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_route_id UUID REFERENCES delivery_routes(id);

-- Create index for delivery route lookups
CREATE INDEX IF NOT EXISTS idx_orders_delivery_route ON orders(delivery_route_id);
