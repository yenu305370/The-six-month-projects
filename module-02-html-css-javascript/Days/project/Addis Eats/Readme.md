# Addis Eats - Food Ordering Web Application

A responsive, client-side web application and management system tailored for food delivery in Addis Ababa, Ethiopia. Built purely with Vanilla HTML5, CSS3, and JavaScript, leveraging browser storage (`localStorage` & `sessionStorage`).

## Key Highlights & Implemented Features

### 👤 Customer-Facing (All 26 Features Completed)

1. **Browse Menu:** Dynamic loading of menu items.
2. **Live Search:** Instant fuzzy filtering by title, ingredients, and description.
3. **Category Filter:** Filter by Ethiopian, Pizza, Burgers, Drinks, or Favorites.
4. **Add to Cart:** Single-click cart addition.
5. **Update Quantity:** Seamless `+` and `-` controls.
6. **Remove from Cart:** Individual item removal with auto-recalculation.
7. **Live ETB Total:** Instant subtotal and delivery calculation in Ethiopian Birr.
8. **Cart Persistence:** Restores cart state on refresh (`addiseats_cart`).
9. **Checkout Form:** Collects full name, phone number, and delivery subcity.
10. **Form Validation:** Validates full name and authentic Ethiopian phone numbers (`+2519...` / `09...`).
11. **Order Confirmation:** Modal summary with unique Order IDs.
12. **Loading States:** CSS animated spinner during data reads.
13. **Empty States:** Friendly feedback for empty cart and zero search results.
14. **Error Handling:** Graceful fallback and retry mechanisms on fetch failures.
15. **Responsive Design:** Mobile-first layout adaptable to mobile, tablet, and desktop.
16. **Order History:** Modal view of previous orders.
17. **Favorites / Wishlist:** Heart toggle with persistence (`addiseats_favorites`).
18. **Dish Detail Modal:** Shows ingredients tags and extended descriptions.
19. **One-Click Reorder:** Instantly repopulates cart from past orders.
20. **Delivery Fee Calculator:** Automatically adjusts fee by subcity (e.g., Bole, CMC, Kazanchis).
21. **Estimated Delivery Time:** Dynamic estimates displayed at checkout.
22. **Dark / Light Mode:** Persistent theme toggle (`addiseats_theme`).
23. **Special Instructions:** Notes box for landmarks and cooking preferences.
24. **Cart Badge Count:** Live badge counter on cart and header.
25. **Keyboard Accessible:** Semantic HTML, ARIA attributes, and full keyboard navigation.
26. **ETB Currency Formatting:** Standardized Ethiopian Birr currency formatter (`ETB XXX.XX`).

---

### 🛠️ Admin Management Portal (All 17 Features Completed)

1. **Admin Login:** Secured credentials portal (`admin` / `admin123`).
2. **Session Management:** `sessionStorage` (`adminLoggedIn`) route guard.
3. **Dashboard Analytics:** Calculates total revenue, total orders, and average order value (AOV).
4. **Top Selling Dishes:** Real-time calculation of highest volume menu items.
5. **Status Breakdown:** Graphical distribution of orders by fulfillment phase.
6. **View All Dishes:** Searchable dish registry.
7. **Add New Dish:** Modal creation tool with dynamic ID generation.
8. **Edit Dish:** Live modification of dish name, price, ingredients, and image.
9. **Delete Dish:** Delete action with browser confirmation safeguard.
10. **Search Dishes:** Filter dishes on the fly.
11. **View All Orders:** Table view with customer and price metadata.
12. **Update Order Status:** Interactive dropdown transitioning orders across `pending` → `preparing` → `delivering` → `delivered`.
13. **Delete Order:** Order removal with verification prompt.
14. **Order Details View:** Full invoice breakdown with delivery fee and notes.
15. **Data Persistence:** Synchronized through `addiseats_orders` and `addiseats_menu`.
16. **Data Seeding:** Automatic fallback to `data/menu.json`.
17. **Logout:** Destroys session state and returns to login.

---

## Getting Started

1. Place all files in a folder named `addis-eats/`.
2. Start any standard local static server (e.g. `python -m http.server 8000` or VS Code _Live Server_).
3. Open `http://localhost:8000/index.html` in your browser.
4. Access the admin dashboard at `http://localhost:8000/admin-login.html` with:
   - **Username:** `admin`
   - **Password:** `admin123`
