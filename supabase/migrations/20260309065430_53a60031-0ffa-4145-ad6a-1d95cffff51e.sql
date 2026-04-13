
-- Seed actual Chowz menu products (upsert by name to avoid duplicates)
INSERT INTO public.products (name, category, price, description, image, available, is_special, special_price, special_label, variants) VALUES
-- Bunny Chow
('Mutton Bunny Chow', 'Bunny Chow', 120, 'Quarter loaf filled with rich mutton curry, potatoes and gravy', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Quarter","price":120},{"label":"Half","price":180}]'::jsonb),
('Chicken Bunny Chow', 'Bunny Chow', 100, 'Quarter loaf stuffed with tender chicken curry', 'https://images.unsplash.com/photo-1545247181-516773cae754?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Quarter","price":100},{"label":"Half","price":160}]'::jsonb),
('Beans Bunny Chow', 'Bunny Chow', 80, 'Quarter loaf filled with sugar beans curry', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Quarter","price":80},{"label":"Half","price":130}]'::jsonb),
('Kebab Chutney Bunny Chow', 'Bunny Chow', 110, 'Quarter loaf with spicy kebab and chutney', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Quarter","price":110},{"label":"Half","price":170}]'::jsonb),
-- Biryanis
('Mutton Biryani', 'Biryanis', 140, 'Aromatic basmati rice layered with mutton on the bone', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', true, false, null, null, null),
('Chicken Biryani', 'Biryanis', 120, 'Fragrant basmati rice with tender chicken pieces', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', true, false, null, null, null),
('Veg Biryani', 'Biryanis', 100, 'Basmati rice with mixed vegetables and aromatic spices', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop', true, false, null, null, null),
('Soya Prawn Biryani', 'Biryanis', 130, 'Basmati rice with soya prawn in Durban spices', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', true, false, null, null, null),
-- Curries
('Mutton Curry', 'Curries', 95, 'Slow-cooked mutton in rich spiced gravy with potatoes', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop', true, false, null, null, null),
('Chicken Curry', 'Curries', 85, 'Traditional Durban chicken curry with potatoes', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', true, false, null, null, null),
('Kebab Chutney Curry', 'Curries', 90, 'Spicy lamb kebab in tangy chutney gravy', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop', true, false, null, null, null),
('Beans Curry', 'Curries', 65, 'Sugar beans slow-cooked in Durban masala', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', true, false, null, null, null),
-- Roti Rolls
('Mutton Roti Roll', 'Roti Rolls', 75, 'Soft roti wrapped with mutton curry filling', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', true, false, null, null, null),
('Chicken Roti Roll', 'Roti Rolls', 65, 'Soft roti wrapped with chicken curry filling', 'https://images.unsplash.com/photo-1545247181-516773cae754?w=400&h=300&fit=crop', true, false, null, null, null),
('Beans Roti Roll', 'Roti Rolls', 55, 'Soft roti wrapped with sugar beans curry', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', true, false, null, null, null),
-- Samoosas
('Mince Samoosas (4pc)', 'Samoosas', 40, 'Crispy pastry filled with spiced mince', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', true, false, null, null, null),
('Veg Samoosas (4pc)', 'Samoosas', 35, 'Crispy pastry filled with spiced vegetables', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', true, false, null, null, null),
('Cheese Samoosas (4pc)', 'Samoosas', 45, 'Golden samoosas filled with melted cheese', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', true, false, null, null, null),
-- Starters
('Chilli Bites (6pc)', 'Starters', 50, 'Spicy deep-fried chilli bites served with chutney', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', true, false, null, null, null),
('Pepper Bites (6pc)', 'Starters', 50, 'Crispy pepper bites with a tangy dip', 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop', true, false, null, null, null),
('Wings (6pc)', 'Starters', 55, 'Crispy fried chicken wings with peri-peri sauce', 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&h=300&fit=crop', true, false, null, null, null),
-- Burgers
('Mutton Burger', 'Burgers', 70, 'Spiced mutton patty with lettuce, tomato and sauce', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Plain","price":70},{"label":"Chilli","price":75}]'::jsonb),
('Chicken Burger', 'Burgers', 65, 'Crumbed chicken fillet burger with slaw', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', true, false, null, null, '[{"label":"Plain","price":65},{"label":"Chilli","price":70}]'::jsonb),
('Veg Burger', 'Burgers', 55, 'Vegetable patty with fresh salad toppings', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', true, false, null, null, null),
-- Toasted Sandwiches
('Cheese & Tomato Toastie', 'Toasted Sandwiches', 35, 'Classic grilled cheese and tomato sandwich', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop', true, false, null, null, null),
('Chicken Mayo Toastie', 'Toasted Sandwiches', 45, 'Toasted sandwich with chicken mayo filling', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop', true, false, null, null, null),
('Curry Chip Cheese Toastie', 'Toasted Sandwiches', 60, 'Loaded toastie with curry, chips and melted cheese', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop', true, false, null, null, null),
-- Chips
('Regular Chips', 'Chips', 25, 'Golden crispy chips', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop', true, false, null, null, null),
('Masala Chips', 'Chips', 35, 'Chips tossed in Durban masala spice', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop', true, false, null, null, null),
('Cheese & Chips', 'Chips', 40, 'Chips smothered in melted cheese', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop', true, false, null, null, null),
-- Extras
('Roti (1pc)', 'Extras', 15, 'Freshly made soft roti bread', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', true, false, null, null, null),
('Rice', 'Extras', 20, 'Steamed basmati rice', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', true, false, null, null, null),
('Salad', 'Extras', 20, 'Fresh garden salad with sambals', 'https://images.unsplash.com/photo-1607532941433-304659e8198a?w=400&h=300&fit=crop', true, false, null, null, null),
-- Drinks
('Coke 500ml', 'Drinks', 18, 'Coca-Cola 500ml', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop', true, false, null, null, null),
('Sprite 500ml', 'Drinks', 18, 'Sprite 500ml', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop', true, false, null, null, null),
('Water 500ml', 'Drinks', 12, 'Still water 500ml', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop', true, false, null, null, null),
-- Specials
('Bunny Chow Special', 'Daily Specials', 130, 'Quarter Mutton Bunny + Masala Chips + Coke', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', true, true, 99, 'Combo Deal', null),
('Biryani Special', 'Daily Specials', 160, 'Chicken Biryani + Salad + Drink', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', true, true, 119, 'Lunch Special', null)
ON CONFLICT DO NOTHING;

-- Seed categories for the new menu structure
INSERT INTO public.categories (name, sort_order) VALUES
('Bunny Chow', 1),
('Biryanis', 2),
('Curries', 3),
('Roti Rolls', 4),
('Samoosas', 5),
('Starters', 6),
('Burgers', 7),
('Toasted Sandwiches', 8),
('Chips', 9),
('Extras', 10),
('Drinks', 11),
('Daily Specials', 12)
ON CONFLICT DO NOTHING;
