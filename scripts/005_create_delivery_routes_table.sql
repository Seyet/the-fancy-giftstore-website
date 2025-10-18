-- Create delivery_routes table
CREATE TABLE IF NOT EXISTS delivery_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_name TEXT NOT NULL,
  description TEXT,
  price_in_kobo INTEGER NOT NULL, -- Price in kobo (Nigerian Naira cents)
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for active routes
CREATE INDEX idx_delivery_routes_active ON delivery_routes(is_active);

-- Enable RLS
ALTER TABLE delivery_routes ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view active delivery routes
CREATE POLICY "Anyone can view active delivery routes"
  ON delivery_routes
  FOR SELECT
  USING (is_active = true);

-- Policy: Only authenticated users can manage delivery routes (admin only)
CREATE POLICY "Authenticated users can manage delivery routes"
  ON delivery_routes
  FOR ALL
  USING (auth.role() = 'authenticated');

-- Insert default delivery routes for Nigerian cities
INSERT INTO delivery_routes (route_name, description, price_in_kobo) VALUES
  ('Lagos Mainland', 'Delivery within Lagos Mainland areas', 150000), -- ₦1,500
  ('Lagos Island', 'Delivery to Lagos Island and Victoria Island', 200000), -- ₦2,000
  ('Abuja', 'Delivery within Abuja FCT', 250000), -- ₦2,500
  ('Port Harcourt', 'Delivery within Port Harcourt', 300000), -- ₦3,000
  ('Ibadan', 'Delivery within Ibadan', 200000), -- ₦2,000
  ('Kano', 'Delivery within Kano', 350000); -- ₦3,500
