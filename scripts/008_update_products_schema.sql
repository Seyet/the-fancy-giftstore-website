-- Add color field and update category to GIFTS ITEMS
ALTER TABLE products ADD COLUMN IF NOT EXISTS color TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS best_selling_count INTEGER DEFAULT 0;

-- Update all existing products to GIFTS ITEMS category
UPDATE products SET category = 'GIFTS ITEMS';

-- Create product_images table for multiple images
CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);

-- Enable RLS
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public can view product images" ON product_images
  FOR SELECT USING (true);

-- Allow authenticated users to manage product images (admin only in practice)
CREATE POLICY "Authenticated users can manage product images" ON product_images
  FOR ALL USING (auth.role() = 'authenticated');
