-- Seed initial products
INSERT INTO products (name, description, price_in_cents, image_url, stock, category) VALUES
  ('Wireless Headphones', 'Premium noise-cancelling wireless headphones with 30-hour battery life', 12999, '/placeholder.svg?height=400&width=400', 50, 'Electronics'),
  ('Smart Watch', 'Fitness tracking smartwatch with heart rate monitor and GPS', 24999, '/placeholder.svg?height=400&width=400', 30, 'Electronics'),
  ('Laptop Backpack', 'Durable water-resistant backpack with padded laptop compartment', 5999, '/placeholder.svg?height=400&width=400', 100, 'Accessories'),
  ('Portable Charger', '20000mAh fast-charging portable power bank', 3999, '/placeholder.svg?height=400&width=400', 75, 'Electronics'),
  ('Bluetooth Speaker', 'Waterproof portable speaker with 360-degree sound', 7999, '/placeholder.svg?height=400&width=400', 60, 'Electronics'),
  ('Desk Lamp', 'LED desk lamp with adjustable brightness and color temperature', 4999, '/placeholder.svg?height=400&width=400', 40, 'Home'),
  ('Wireless Mouse', 'Ergonomic wireless mouse with precision tracking', 2999, '/placeholder.svg?height=400&width=400', 120, 'Accessories'),
  ('USB-C Hub', '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader', 4499, '/placeholder.svg?height=400&width=400', 80, 'Accessories')
ON CONFLICT DO NOTHING;
