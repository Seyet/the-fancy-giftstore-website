-- Add RLS policies for products table to allow INSERT, UPDATE, and DELETE operations
-- This fixes the issue where admin cannot create, update, or delete products

-- Allow authenticated users to insert products
CREATE POLICY "products_insert_authenticated"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow service role to insert products (for API operations)
CREATE POLICY "products_insert_service_role"
  ON products FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Allow authenticated users to update products
CREATE POLICY "products_update_authenticated"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow service role to update products (for API operations)
CREATE POLICY "products_update_service_role"
  ON products FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete products
CREATE POLICY "products_delete_authenticated"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Allow service role to delete products (for API operations)
CREATE POLICY "products_delete_service_role"
  ON products FOR DELETE
  TO service_role
  USING (true);

-- Also add policies for product_images table if it exists
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'product_images') THEN
    -- Allow authenticated users to insert product images
    EXECUTE 'CREATE POLICY IF NOT EXISTS "product_images_insert_authenticated"
      ON product_images FOR INSERT
      TO authenticated
      WITH CHECK (true)';

    -- Allow service role to insert product images
    EXECUTE 'CREATE POLICY IF NOT EXISTS "product_images_insert_service_role"
      ON product_images FOR INSERT
      TO service_role
      WITH CHECK (true)';

    -- Allow authenticated users to delete product images
    EXECUTE 'CREATE POLICY IF NOT EXISTS "product_images_delete_authenticated"
      ON product_images FOR DELETE
      TO authenticated
      USING (true)';

    -- Allow service role to delete product images
    EXECUTE 'CREATE POLICY IF NOT EXISTS "product_images_delete_service_role"
      ON product_images FOR DELETE
      TO service_role
      USING (true)';
  END IF;
END $$;
