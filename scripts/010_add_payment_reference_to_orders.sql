-- Add payment reference column to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference TEXT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_payment_reference ON orders(payment_reference);
