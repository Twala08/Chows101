import type { Tables, Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

const defaultOrderFields = { cancellation_fee: 0, allergy_notes: null as string | null };

// ── Mock Orders with REAL Chowz products ──
export const DEMO_KITCHEN_ORDERS: Tables<'orders'>[] = [
  {
    ...defaultOrderFields, id: 'demo-0001-4000-8000-000000000001', user_id: 'demo', customer_name: 'Thabo Mokoena', customer_email: 'thabo@email.com', customer_phone: '+27 82 345 6789',
    delivery_address: '42 Rivonia Rd, Sandton', items: [{ product_name: 'Mutton Bunny Chow (Quarter)', quantity: 2, price: 120, include_cutlery: true }, { product_name: 'Masala Chips', quantity: 1, price: 35, include_cutlery: false }] as any,
    subtotal: 275, delivery_fee: 25, total: 300, status: 'Received' as any, notes: 'Extra chutney please', payment_status: 'paid', payment_reference: 'PAY-D001',
    branch: 'Fourways', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 3 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-0002-4000-8000-000000000002', user_id: 'demo', customer_name: 'Naledi Dlamini', customer_email: 'naledi@email.com', customer_phone: '+27 71 234 5678',
    delivery_address: '15 Jan Smuts Ave, Rosebank', items: [{ product_name: 'Chicken Biryani', quantity: 1, price: 120 }, { product_name: 'Salad', quantity: 1, price: 20 }, { product_name: 'Coke 500ml', quantity: 2, price: 18 }] as any,
    subtotal: 176, delivery_fee: 0, total: 176, status: 'Received' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D002',
    branch: 'Rosebank', driver_id: null, delivery_type: 'pickup', created_at: new Date(Date.now() - 8 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-0003-4000-8000-000000000003', user_id: 'demo', customer_name: 'James van der Berg', customer_email: 'james@email.com', customer_phone: '+27 83 456 7890',
    delivery_address: '88 William Nicol Dr, Fourways', items: [{ product_name: 'Mutton Biryani', quantity: 1, price: 140 }, { product_name: 'Roti (1pc)', quantity: 2, price: 15 }, { product_name: 'Sprite 500ml', quantity: 1, price: 18 }] as any,
    subtotal: 188, delivery_fee: 25, total: 213, status: 'Preparing' as any, notes: 'Extra raita on the side', payment_status: 'paid', payment_reference: 'PAY-D003',
    branch: 'Fourways', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 18 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-0004-4000-8000-000000000004', user_id: 'demo', customer_name: 'Zanele Khumalo', customer_email: 'zanele@email.com', customer_phone: '+27 76 567 8901',
    delivery_address: '23 Linden Rd, Randburg', items: [{ product_name: 'Kebab Chutney Bunny Chow (Half)', quantity: 1, price: 170 }, { product_name: 'Cheese & Chips', quantity: 1, price: 40 }] as any,
    subtotal: 210, delivery_fee: 0, total: 210, status: 'Preparing' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D004',
    branch: 'Fourways', driver_id: null, delivery_type: 'pickup', created_at: new Date(Date.now() - 25 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-0005-4000-8000-000000000005', user_id: 'demo', customer_name: 'Pieter Botha', customer_email: 'pieter@email.com', customer_phone: '+27 84 678 9012',
    delivery_address: '7 Grayston Dr, Sandton', items: [{ product_name: 'Chicken Roti Roll', quantity: 3, price: 65 }, { product_name: 'Mince Samoosas (4pc)', quantity: 2, price: 40 }, { product_name: 'Water 500ml', quantity: 3, price: 12 }] as any,
    subtotal: 311, delivery_fee: 25, total: 336, status: 'Ready for Pickup' as any, notes: 'Office delivery — ask for reception', payment_status: 'paid', payment_reference: 'PAY-D005',
    branch: 'Fourways', driver_id: 'driver-demo', delivery_type: 'delivery', created_at: new Date(Date.now() - 35 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-0006-4000-8000-000000000006', user_id: 'demo', customer_name: 'Ayanda Nkosi', customer_email: 'ayanda@email.com', customer_phone: '+27 79 789 0123',
    delivery_address: '51 Oxford Rd, Rosebank', items: [{ product_name: 'Beans Bunny Chow (Quarter)', quantity: 1, price: 80 }, { product_name: 'Coke 500ml', quantity: 1, price: 18 }] as any,
    subtotal: 98, delivery_fee: 0, total: 98, status: 'Ready for Pickup' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D006',
    branch: 'Rosebank', driver_id: null, delivery_type: 'pickup', created_at: new Date(Date.now() - 40 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
];

export const DEMO_DRIVER_AVAILABLE: Tables<'orders'>[] = [
  {
    ...defaultOrderFields, id: 'demo-da01-4000-8000-000000000001', user_id: 'demo', customer_name: 'Pieter Botha', customer_email: 'pieter@email.com', customer_phone: '+27 84 678 9012',
    delivery_address: '7 Grayston Dr, Sandton', items: [{ product_name: 'Chicken Roti Roll', quantity: 3, price: 65 }, { product_name: 'Mince Samoosas (4pc)', quantity: 2, price: 40 }] as any,
    subtotal: 275, delivery_fee: 30, total: 305, status: 'Ready for Pickup' as any, notes: 'Office delivery — ask for reception', payment_status: 'paid', payment_reference: 'PAY-DA01',
    branch: 'Fourways', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 12 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-da02-4000-8000-000000000002', user_id: 'demo', customer_name: 'Lerato Molefe', customer_email: 'lerato@email.com', customer_phone: '+27 85 444 5555',
    delivery_address: '22 Beyers Naude Dr, Blackheath', items: [{ product_name: 'Mutton Biryani', quantity: 1, price: 140 }, { product_name: 'Coke 500ml', quantity: 2, price: 18 }] as any,
    subtotal: 176, delivery_fee: 25, total: 201, status: 'Ready for Pickup' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-DA02',
    branch: 'Fourways', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 8 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-da03-4000-8000-000000000003', user_id: 'demo', customer_name: 'Bongani Khumalo', customer_email: 'bongani@email.com', customer_phone: '+27 86 555 6666',
    delivery_address: '3 Corlett Dr, Melrose', items: [{ product_name: 'Beans Bunny Chow (Half)', quantity: 1, price: 130 }, { product_name: 'Masala Chips', quantity: 1, price: 35 }] as any,
    subtotal: 165, delivery_fee: 20, total: 185, status: 'Ready for Pickup' as any, notes: 'Ring the bell twice', payment_status: 'paid', payment_reference: 'PAY-DA03',
    branch: 'Rosebank', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 5 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
];

export const DEMO_DRIVER_ACTIVE: Tables<'orders'>[] = [
  {
    ...defaultOrderFields, id: 'demo-dt01-4000-8000-000000000001', user_id: 'demo', customer_name: 'Fatima Patel', customer_email: 'fatima@email.com', customer_phone: '+27 76 444 5566',
    delivery_address: '18 Rivonia Blvd, Rivonia', items: [{ product_name: 'Soya Prawn Biryani', quantity: 1, price: 130 }, { product_name: 'Wings (6pc)', quantity: 1, price: 55 }] as any,
    subtotal: 185, delivery_fee: 25, total: 210, status: 'In Transit' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-DT01',
    branch: 'Fourways', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 20 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-dt02-4000-8000-000000000002', user_id: 'demo', customer_name: 'Thabo Mokoena', customer_email: 'thabo@email.com', customer_phone: '+27 82 345 6789',
    delivery_address: '42 Rivonia Rd, Sandton', items: [{ product_name: 'Mutton Bunny Chow (Quarter)', quantity: 2, price: 120 }, { product_name: 'Sprite 500ml', quantity: 1, price: 18 }] as any,
    subtotal: 258, delivery_fee: 30, total: 288, status: 'In Transit' as any, notes: 'Extra chutney please', payment_status: 'paid', payment_reference: 'PAY-DT02',
    branch: 'Fourways', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 15 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
];

export const DEMO_COMPLETED_ORDERS: Tables<'orders'>[] = [
  {
    ...defaultOrderFields, id: 'demo-c001-4000-8000-000000000001', user_id: 'demo', customer_name: 'Sipho Mthembu', customer_email: 'sipho@email.com', customer_phone: '+27 82 111 2233',
    delivery_address: '12 Maude St, Sandton', items: [{ product_name: 'Mutton Curry', quantity: 1, price: 95 }, { product_name: 'Rice', quantity: 1, price: 20 }, { product_name: 'Roti (1pc)', quantity: 2, price: 15 }] as any,
    subtotal: 145, delivery_fee: 25, total: 170, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D010',
    branch: 'Fourways', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 90 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-c002-4000-8000-000000000002', user_id: 'demo', customer_name: 'Lisa Pretorius', customer_email: 'lisa@email.com', customer_phone: '+27 71 222 3344',
    delivery_address: '5 Witkoppen Rd, Fourways', items: [{ product_name: 'Chicken Bunny Chow (Half)', quantity: 2, price: 160 }] as any,
    subtotal: 320, delivery_fee: 25, total: 345, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D011',
    branch: 'Fourways', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 120 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-c003-4000-8000-000000000003', user_id: 'demo', customer_name: 'David Ndaba', customer_email: 'david@email.com', customer_phone: '+27 83 333 4455',
    delivery_address: '30 Bram Fischer Dr, Randburg', items: [{ product_name: 'Veg Samoosas (4pc)', quantity: 2, price: 35 }, { product_name: 'Cheese Samoosas (4pc)', quantity: 1, price: 45 }] as any,
    subtotal: 115, delivery_fee: 0, total: 115, status: 'Cancelled' as any, notes: 'Customer cancelled', payment_status: 'refunded', payment_reference: 'PAY-D012',
    branch: 'Rosebank', driver_id: null, delivery_type: 'pickup', created_at: new Date(Date.now() - 150 * 60000).toISOString(), updated_at: new Date().toISOString(),
    cancellation_fee: 57.5,
  },
  {
    ...defaultOrderFields, id: 'demo-c004-4000-8000-000000000004', user_id: 'demo', customer_name: 'Fatima Patel', customer_email: 'fatima@email.com', customer_phone: '+27 76 444 5566',
    delivery_address: '18 Rivonia Blvd, Rivonia', items: [{ product_name: 'Soya Prawn Biryani', quantity: 1, price: 130 }, { product_name: 'Wings (6pc)', quantity: 1, price: 55 }, { product_name: 'Coke 500ml', quantity: 2, price: 18 }] as any,
    subtotal: 221, delivery_fee: 25, total: 246, status: 'In Transit' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D013',
    branch: 'Fourways', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 50 * 60000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-c005-4000-8000-000000000005', user_id: 'demo', customer_name: 'Bongani Khumalo', customer_email: 'bongani@email.com', customer_phone: '+27 86 555 6666',
    delivery_address: '3 Corlett Dr, Melrose', items: [{ product_name: 'Mutton Roti Roll', quantity: 2, price: 75 }, { product_name: 'Chilli Bites (6pc)', quantity: 1, price: 50 }] as any,
    subtotal: 200, delivery_fee: 25, total: 225, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D014',
    branch: 'Rosebank', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 2 * 3600000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-c006-4000-8000-000000000006', user_id: 'demo', customer_name: 'Zanele Mthembu', customer_email: 'zanele@email.com', customer_phone: '+27 87 666 7777',
    delivery_address: '17 Oxford Rd, Parktown', items: [{ product_name: 'Veg Burger', quantity: 1, price: 55 }, { product_name: 'Masala Chips', quantity: 1, price: 35 }] as any,
    subtotal: 90, delivery_fee: 25, total: 115, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-D015',
    branch: 'Rosebank', driver_id: 'demo-current-driver', delivery_type: 'delivery', created_at: new Date(Date.now() - 3 * 3600000).toISOString(), updated_at: new Date().toISOString(),
  },
];

export const ALL_DEMO_ORDERS = [...DEMO_KITCHEN_ORDERS, ...DEMO_COMPLETED_ORDERS];

// ── Mock Drivers ──
export const DEMO_DRIVERS: Tables<'drivers'>[] = [
  { id: 'driver-1', user_id: 'du1', name: 'Kagiso Rabada', phone: '+27 71 100 2000', status: 'Available', assigned_location: 'Fourways', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'driver-2', user_id: 'du2', name: 'Temba Bavuma', phone: '+27 72 200 3000', status: 'Busy', assigned_location: 'Rosebank', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'driver-3', user_id: 'du3', name: 'Lungi Ngidi', phone: '+27 73 300 4000', status: 'Offline', assigned_location: 'Fourways', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

// ── Mock Stores ──
export const DEMO_STORES = [
  { id: 's1', name: 'CHOWZ Fourways', branch_key: 'Fourways', address: 'Shop 7, The Straight Shopping Centre, Fourways', created_at: new Date().toISOString() },
  { id: 's2', name: 'CHOWZ Rosebank', branch_key: 'Rosebank', address: 'Rosebank, Johannesburg', created_at: new Date().toISOString() },
];

// ── Mock Users ──
interface UserWithRoles extends Tables<'profiles'> {
  roles: AppRole[];
}

export const DEMO_USERS: UserWithRoles[] = [
  { id: 'p1', user_id: 'mu1', name: 'Thabo Mokoena', email: 'thabo@mail.com', phone: '+27 82 111 2222', delivery_address: '12 Rivonia Rd, Sandton', delivery_location: null, assigned_branch: 'Fourways', created_at: '2025-01-15T08:00:00Z', updated_at: new Date().toISOString(), roles: ['customer'] },
  { id: 'p2', user_id: 'mu2', name: 'Naledi Dlamini', email: 'naledi@mail.com', phone: '+27 83 222 3333', delivery_address: '45 Jan Smuts Ave, Rosebank', delivery_location: null, assigned_branch: 'Rosebank', created_at: '2025-02-10T09:00:00Z', updated_at: new Date().toISOString(), roles: ['customer', 'merchant'] },
  { id: 'p3', user_id: 'mu3', name: 'Kagiso Rabada', email: 'kagiso@mail.com', phone: '+27 71 100 2000', delivery_address: null, delivery_location: null, assigned_branch: 'Fourways', created_at: '2025-01-20T10:00:00Z', updated_at: new Date().toISOString(), roles: ['driver'] },
  { id: 'p4', user_id: 'mu4', name: 'Temba Bavuma', email: 'temba@mail.com', phone: '+27 72 200 3000', delivery_address: null, delivery_location: null, assigned_branch: 'Rosebank', created_at: '2025-02-01T11:00:00Z', updated_at: new Date().toISOString(), roles: ['driver'] },
  { id: 'p5', user_id: 'mu5', name: 'Sipho Nkosi', email: 'sipho@mail.com', phone: '+27 84 333 4444', delivery_address: '8 William Nicol Dr, Fourways', delivery_location: null, assigned_branch: null, created_at: '2025-03-01T12:00:00Z', updated_at: new Date().toISOString(), roles: ['customer'] },
  { id: 'p6', user_id: 'mu6', name: 'Lerato Molefe', email: 'lerato@mail.com', phone: '+27 85 444 5555', delivery_address: '22 Beyers Naude Dr', delivery_location: null, assigned_branch: null, created_at: '2025-03-05T13:00:00Z', updated_at: new Date().toISOString(), roles: ['customer'] },
  { id: 'p7', user_id: 'mu7', name: 'Admin User', email: 'admin@chowz.co.za', phone: '+27 60 000 0001', delivery_address: null, delivery_location: null, assigned_branch: null, created_at: '2024-12-01T08:00:00Z', updated_at: new Date().toISOString(), roles: ['admin'] },
  { id: 'p8', user_id: 'mu8', name: 'Fatima Patel', email: 'fatima@mail.com', phone: '+27 76 444 5566', delivery_address: '18 Rivonia Blvd, Rivonia', delivery_location: null, assigned_branch: null, created_at: '2025-04-10T14:00:00Z', updated_at: new Date().toISOString(), roles: ['customer'] },
];

// ── Mock Driver Applications ──
export const DEMO_APPLICATIONS = [
  { id: 'app1', user_id: 'au1', name: 'Lungi Ngidi', email: 'lungi@mail.com', phone: '+27 73 300 4000', vehicle_type: 'car', vehicle_make: 'Toyota', vehicle_model: 'Corolla', vehicle_year: '2020', vehicle_color: 'White', vehicle_registration: 'GP 123 ABC', license_number: 'DL-98765', license_url: null, notes: 'Available weekdays and weekends', status: 'pending' as const, reviewed_by: null, reviewed_at: null, created_at: new Date(Date.now() - 2 * 3600000).toISOString(), updated_at: new Date().toISOString() },
  { id: 'app2', user_id: 'au2', name: 'Anrich Nortje', email: 'anrich@mail.com', phone: '+27 74 400 5000', vehicle_type: 'motorcycle', vehicle_make: 'Honda', vehicle_model: 'CBR 250', vehicle_year: '2022', vehicle_color: 'Red', vehicle_registration: 'GP 456 DEF', license_number: 'DL-54321', license_url: null, notes: 'Full-time availability', status: 'pending' as const, reviewed_by: null, reviewed_at: null, created_at: new Date(Date.now() - 24 * 3600000).toISOString(), updated_at: new Date().toISOString() },
  { id: 'app3', user_id: 'au3', name: 'Marco Jansen', email: 'marco@mail.com', phone: '+27 75 500 6000', vehicle_type: 'scooter', vehicle_make: 'Vespa', vehicle_model: 'Primavera', vehicle_year: '2021', vehicle_color: 'Blue', vehicle_registration: 'GP 789 GHI', license_number: 'DL-11111', license_url: null, notes: null, status: 'approved' as const, reviewed_by: 'mu7', reviewed_at: new Date(Date.now() - 48 * 3600000).toISOString(), created_at: new Date(Date.now() - 72 * 3600000).toISOString(), updated_at: new Date().toISOString() },
  { id: 'app4', user_id: 'au4', name: 'Dean Elgar', email: 'dean@mail.com', phone: '+27 76 600 7000', vehicle_type: 'car', vehicle_make: 'VW', vehicle_model: 'Polo', vehicle_year: '2019', vehicle_color: 'Silver', vehicle_registration: 'GP 321 JKL', license_number: 'DL-22222', license_url: null, notes: 'Only evenings', status: 'rejected' as const, reviewed_by: 'mu7', reviewed_at: new Date(Date.now() - 96 * 3600000).toISOString(), created_at: new Date(Date.now() - 120 * 3600000).toISOString(), updated_at: new Date().toISOString() },
];

// ── Demo Cart Items ──
export const DEMO_CART_ITEMS = [
  { product_id: 'demo-p1', product_name: 'Mutton Bunny Chow', variant_label: 'Quarter', price: 120, quantity: 1, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop' },
  { product_id: 'demo-p2', product_name: 'Chicken Biryani', variant_label: 'Regular', price: 120, quantity: 1, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop' },
  { product_id: 'demo-p3', product_name: 'Masala Chips', variant_label: 'Regular', price: 35, quantity: 2, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop' },
  { product_id: 'demo-p4', product_name: 'Coke 500ml', variant_label: 'Regular', price: 18, quantity: 2, image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop' },
];

// ── Demo Order History ──
export const DEMO_ORDER_HISTORY: Tables<'orders'>[] = [
  ...DEMO_COMPLETED_ORDERS.filter(o => o.status === 'Delivered').map(o => ({ ...o, user_id: 'current-demo-user' })),
  {
    ...defaultOrderFields, id: 'demo-h001-4000-8000-000000000001', user_id: 'current-demo-user', customer_name: 'Demo User', customer_email: 'demo@chowz.co.za', customer_phone: '+27 82 000 0000',
    delivery_address: '123 Demo St, Sandton', items: [{ product_name: 'Bunny Chow Special', quantity: 1, price: 99 }] as any,
    subtotal: 99, delivery_fee: 25, total: 124, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-DEMO-1',
    branch: 'Fourways', driver_id: 'driver-1', delivery_type: 'delivery', created_at: new Date(Date.now() - 24 * 3600000).toISOString(), updated_at: new Date().toISOString(),
  },
  {
    ...defaultOrderFields, id: 'demo-h002-4000-8000-000000000002', user_id: 'current-demo-user', customer_name: 'Demo User', customer_email: 'demo@chowz.co.za', customer_phone: '+27 82 000 0000',
    delivery_address: 'Pickup at Rosebank', items: [{ product_name: 'Mutton Biryani', quantity: 1, price: 140 }, { product_name: 'Roti (1pc)', quantity: 2, price: 15 }] as any,
    subtotal: 170, delivery_fee: 0, total: 170, status: 'Delivered' as any, notes: null, payment_status: 'paid', payment_reference: 'PAY-DEMO-2',
    branch: 'Rosebank', driver_id: null, delivery_type: 'pickup', created_at: new Date(Date.now() - 3 * 24 * 3600000).toISOString(), updated_at: new Date().toISOString(),
  },
];

// ── Demo Tracking Order ──
export const DEMO_TRACKING_ORDER: Tables<'orders'> = {
  ...defaultOrderFields, id: 'demo-track-0001-8000-000000000001', user_id: 'current-demo-user', customer_name: 'Demo User', customer_email: 'demo@chowz.co.za', customer_phone: '+27 82 000 0000',
  delivery_address: '42 Rivonia Rd, Sandton', items: [{ product_name: 'Mutton Bunny Chow (Quarter)', quantity: 2, price: 120 }, { product_name: 'Masala Chips', quantity: 1, price: 35 }] as any,
  subtotal: 275, delivery_fee: 25, total: 300, status: 'Preparing' as any, notes: 'Extra chutney please', payment_status: 'paid', payment_reference: 'PAY-TRACK',
  branch: 'Fourways', driver_id: null, delivery_type: 'delivery', created_at: new Date(Date.now() - 15 * 60000).toISOString(), updated_at: new Date().toISOString(),
};

export const DEMO_MESSAGES: Tables<'messages'>[] = [
  { id: 'msg-1', order_id: DEMO_TRACKING_ORDER.id, sender_id: null, sender_name: 'Kitchen', sender_type: 'merchant', content: '🔥 Your order is being prepared! Estimated 20 mins.', created_at: new Date(Date.now() - 10 * 60000).toISOString() },
  { id: 'msg-2', order_id: DEMO_TRACKING_ORDER.id, sender_id: 'current-demo-user', sender_name: 'You', sender_type: 'customer', content: 'Thank you! Can you add extra chutney?', created_at: new Date(Date.now() - 8 * 60000).toISOString() },
  { id: 'msg-3', order_id: DEMO_TRACKING_ORDER.id, sender_id: null, sender_name: 'Kitchen', sender_type: 'merchant', content: 'Sure thing! Extra chutney added 👍', created_at: new Date(Date.now() - 6 * 60000).toISOString() },
];
