# StyleMart – Clothing E-Commerce Store

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Product catalog with clothing items (men, women, kids categories)
- Product listing page with filters (category, price range, size)
- Product detail page with image, description, price, size selector, add-to-cart
- Shopping cart (view, update quantity, remove items)
- Checkout page with order summary and place order
- Admin panel to add/edit/remove products
- Order management (backend stores orders)
- Sample clothing products with images

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- `Product` type: id, name, description, category, price, sizes, imageUrl, stock, rating
- `Order` type: id, userId, items, totalAmount, status, createdAt
- `CartItem` type: productId, size, quantity
- CRUD operations for products (admin)
- Cart management per user (add, update, remove, get)
- Place order, get orders by user
- Query products by category, search by name
- Seed sample clothing products

### Frontend
- Homepage: hero banner, featured products, category shortcuts
- Product listing page with category filter, price filter, size filter, search
- Product detail page with image gallery, size picker, add-to-cart
- Cart sidebar/drawer with item list and checkout button
- Checkout page with order summary and confirm button
- Admin page: product management table (add/edit/delete)
- Responsive layout, mobile-friendly
- Toast notifications for cart actions
