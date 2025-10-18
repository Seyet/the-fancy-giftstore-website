-- Update existing products to Nigerian Naira (multiply by 100 for kobo)
-- Assuming current prices are in USD cents, converting to NGN at ~1600 rate
UPDATE products SET price_in_cents = price_in_cents * 16 WHERE price_in_cents > 0;

-- Note: This is a one-time migration. Adjust the multiplier based on your needs.
