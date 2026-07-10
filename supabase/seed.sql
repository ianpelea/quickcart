-- QuickCart seed data
-- Run this AFTER schema.sql. Safe to re-run: it clears products first.
-- Images use Unsplash source URLs so the listing looks real out of the box.

truncate table public.order_items cascade;
delete from public.orders;
delete from public.products;

insert into public.products (name, description, price, image_url, stock) values
  ('Aurora Wireless Headphones',
   'Over-ear Bluetooth headphones with active noise cancellation and 30-hour battery life.',
   129.99,
   'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
   25),

  ('Terra Stainless Water Bottle',
   'Vacuum-insulated 750ml bottle that keeps drinks cold for 24 hours.',
   24.50,
   'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80',
   80),

  ('Nimbus Mechanical Keyboard',
   'Compact 75% hot-swappable mechanical keyboard with tactile brown switches.',
   89.00,
   'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
   40),

  ('Lumen Smart Desk Lamp',
   'LED desk lamp with adjustable color temperature and USB-C charging port.',
   45.75,
   'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
   60),

  ('Drift Ergonomic Mouse',
   'Wireless vertical mouse designed to reduce wrist strain during long sessions.',
   39.99,
   'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
   50),

  ('Cove Canvas Backpack',
   'Water-resistant 20L backpack with a padded laptop sleeve and hidden pockets.',
   64.00,
   'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
   35),

  ('Pulse Fitness Tracker',
   'Waterproof fitness band with heart-rate monitoring and 7-day battery.',
   59.90,
   'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=600&q=80',
   45),

  ('Ember Ceramic Mug Set',
   'Set of four handmade 350ml ceramic mugs in assorted earth tones.',
   32.25,
   'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80',
   70),

  ('Solstice Portable Speaker',
   'Pocket-sized Bluetooth speaker with rich bass and IPX7 water resistance.',
   49.99,
   'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
   30),

  ('Grove Bamboo Cutting Board',
   'Large organic bamboo cutting board with a juice groove and handles.',
   28.00,
   'https://images.unsplash.com/photo-1584990347449-a2d4c2c9f8f9?auto=format&fit=crop&w=600&q=80',
   90);
