export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  variants?: { label: string; price: number }[];
  available: boolean;
}

export const CATEGORIES = ['All', 'Bites', 'Samoosas', 'Bunnies', 'Mini Bunnies', 'Curries', 'Toasted Sandwiches', 'Burgers', 'Chips', 'Daily Specials'];

export const PRODUCTS: Product[] = [
  {
    id: '1', name: 'Chilli Bites (6pc)', category: 'Bites', price: 50,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop',
    description: 'Spicy deep-fried chilli bites served with chutney', available: true,
  },
  {
    id: '2', name: 'Pepper Bites (6pc)', category: 'Bites', price: 50,
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop',
    description: 'Crispy pepper bites with a tangy dip', available: true,
  },
  {
    id: '3', name: 'Samoosas (4pc)', category: 'Samoosas', price: 40,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop',
    description: 'Crispy pastry filled with spiced mince or veg', available: true,
    variants: [{ label: 'Mince', price: 40 }, { label: 'Veg', price: 35 }],
  },
  {
    id: '4', name: 'Cheese Samoosas (4pc)', category: 'Samoosas', price: 45,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop',
    description: 'Golden samoosas filled with melted cheese', available: true,
  },
  {
    id: '5', name: 'Mutton Bunny', category: 'Bunnies', price: 85,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop',
    description: 'Quarter loaf filled with rich mutton curry', available: true,
    variants: [{ label: 'Quarter', price: 85 }, { label: 'Half', price: 120 }],
  },
  {
    id: '6', name: 'Chicken Bunny', category: 'Bunnies', price: 75,
    image: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=400&h=300&fit=crop',
    description: 'Quarter loaf stuffed with chicken curry', available: true,
    variants: [{ label: 'Quarter', price: 75 }, { label: 'Half', price: 110 }],
  },
  {
    id: '7', name: 'Beans Bunny', category: 'Bunnies', price: 55,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop',
    description: 'Quarter loaf filled with sugar beans curry', available: true,
  },
  {
    id: '8', name: 'Mini Mutton Bunny', category: 'Mini Bunnies', price: 55,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    description: 'Mini bread roll with mutton curry filling', available: true,
  },
  {
    id: '9', name: 'Mini Chicken Bunny', category: 'Mini Bunnies', price: 45,
    image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?w=400&h=300&fit=crop',
    description: 'Mini bread roll with chicken curry filling', available: true,
  },
  {
    id: '10', name: 'Mutton Curry', category: 'Curries', price: 95,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop',
    description: 'Slow-cooked mutton in rich spiced gravy', available: true,
  },
  {
    id: '11', name: 'Chicken Curry', category: 'Curries', price: 85,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop',
    description: 'Traditional chicken curry with potatoes', available: true,
  },
  {
    id: '12', name: 'Cheese & Tomato Toastie', category: 'Toasted Sandwiches', price: 35,
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop',
    description: 'Classic grilled cheese and tomato sandwich', available: true,
  },
  {
    id: '13', name: 'Chicken Mayo Toastie', category: 'Toasted Sandwiches', price: 45,
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop',
    description: 'Toasted sandwich with chicken mayo filling', available: true,
  },
  {
    id: '14', name: 'Classic Burger', category: 'Burgers', price: 65,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    description: 'Beef patty with lettuce, tomato, and sauce', available: true,
  },
  {
    id: '15', name: 'Chicken Burger', category: 'Burgers', price: 60,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    description: 'Crumbed chicken fillet burger with slaw', available: true,
  },
  {
    id: '16', name: 'Regular Chips', category: 'Chips', price: 25,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop',
    description: 'Golden crispy chips', available: true,
  },
  {
    id: '17', name: 'Masala Chips', category: 'Chips', price: 35,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop',
    description: 'Chips tossed in masala spice', available: true,
  },
  {
    id: '18', name: 'Daily Special', category: 'Daily Specials', price: 70,
    image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400&h=300&fit=crop',
    description: 'Check our daily specials board for today\'s offering', available: true,
  },
];
