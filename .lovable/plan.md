

# CHOWZ Restaurant Delivery App

A full-stack food delivery platform for an Indian cuisine restaurant in Johannesburg, with a dark theme (black background `#000`, cards `#1A1A1A`, accent red `#E31837`).

## Design System
- **Dark theme**: Black background, `#1A1A1A` cards, `white/5` borders
- **Brand red**: `#E31837` for buttons, accents, icons
- **Typography**: Bold/black weight headings, white text, `white/60` secondary text
- **Rounded cards** (`rounded-2xl`), smooth Framer Motion animations

## Pages & Features

### 1. Home / Menu Page
- Hero section with gradient overlay and tagline ("Crave it. Order it.")
- Search bar + category tabs (All, Starters, Mains, etc.)
- Product grid with cards showing image, name, price, and "Add to Cart"
- Cart stored in localStorage, toast notifications on add

### 2. Cart Page
- List cart items with quantity controls (+/-)
- Subtotal + R20 delivery fee calculation
- Proceed to checkout button

### 3. Profile Setup (post-registration)
- Form: name, phone, email, delivery address
- **Leaflet map** showing two restaurant locations (Fourways & Rosebank)
- Geocoding via OpenStreetMap Nominatim to find closest branch
- Saves profile to Supabase, auto-assigns nearest restaurant

### 4. Checkout
- Pre-filled customer details from profile
- Order summary sidebar with item breakdown
- Estimated delivery time (45-60 min)
- **Paystack payment integration** via Edge Function
- Creates order in database, redirects to Paystack

### 5. Order Success
- Confirmation screen with order details after payment callback

### 6. Order Tracking
- Search by order ID
- Visual status stepper (Received → Preparing → Ready → In Transit → Delivered)
- Customer-to-driver messaging

### 7. Order History
- List of past orders filtered by logged-in user's email
- Status badges with color coding

### 8. Merchant Dashboard (role-gated)
- Order management with tabs: Received, Preparing, Ready for Pickup
- Status progression buttons (Accept → Mark Ready)
- Order cards with customer details, items, notes, delivery info

### 9. Driver Portal (role-gated)
- Driver login by ID
- Tabs: Available orders (filtered by assigned location), Active (In Transit), Completed
- Accept order, mark as delivered
- Driver-to-customer messaging

### 10. Admin Dashboard (role-gated)
- Stats overview (today's orders, revenue, active drivers)
- Full order list with search, status filter, driver assignment
- Status management dropdown

### 11. User Management (admin only)
- List all users with search
- Role assignment (Customer, Merchant, Driver)

## Backend (Lovable Cloud / Supabase)

### Database Tables
- **profiles** — name, phone, email, delivery_address, delivery_location
- **products** — name, category, price, image, variants, available flag
- **orders** — customer info, items (JSON), status, payment info, driver_id, timestamps
- **drivers** — name, phone, assigned_location, status
- **messages** — order_id, sender_type, sender_name, content
- **user_roles** — user_id, role (admin/merchant/driver/customer)

### Auth
- Supabase Auth with email signup
- Role-based access using `user_roles` table with security definer function
- RLS policies on all tables

### Edge Functions
- **initializePayment** — creates Paystack transaction
- **verifyPayment** — webhook/callback to confirm payment and update order status

### Paystack Integration
- Edge function to initialize payments with amount, email, reference
- Redirect to Paystack checkout
- Callback handling to update order status to "Received"

## Navigation
- Sticky top navbar with CHOWZ branding
- Cart icon with item count badge
- Conditional nav items based on user role
- Mobile-responsive hamburger menu

