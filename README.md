# Simple E-commerce Store

A modern, responsive, and elegant full-stack e-commerce store built to fulfill the requirements of the Full Stack Web Development internship project. 

The application allows users to browse a product catalog, filter by categories, search for products, view details, register and log in to accounts, manage a shopping cart, and place orders with shipping information.

---

## Technical Features

- **Responsive Design**: Mobile, tablet, laptop, and desktop compatible. Crafted with CSS Flexbox, CSS Grid, custom variables, and elegant hover animations.
- **Resilient Hybrid Database Architecture**: The server automatically connects to a local MongoDB instance. If MongoDB is not running, the application seamlessly falls back to a **Mock Mode (In-memory database)**, ensuring immediate interactivity and testing without any setup.
- **Session-Based Cart and Authentication**: Managed on the server using `express-session` and secured with `bcryptjs` password hashing.
- **Dynamic Frontend Routing**: Handled using client-side vanilla JavaScript to fetch APIs dynamically and update the DOM.

---

## Technology Stack

- **Frontend**: HTML5, CSS3 (Vanilla CSS with Outfit font & Custom variables), Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Authentication**: BcryptJS, Express Session
- **Package Manager**: npm

---

## Folder Structure

```text
ECommerceStore/
├── client/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   ├── images/
│   │   ├── electronics.jpg
│   │   ├── fashion.jpg
│   │   ├── shoes.jpg
│   │   └── accessories.jpg
│   ├── index.html
│   ├── products.html
│   ├── product.html
│   ├── cart.html
│   ├── login.html
│   ├── register.html
│   ├── checkout.html
│   └── success.html
├── server/
│   ├── config/
│   │   ├── db.js
│   │   ├── mockData.js
│   │   ├── seed.js
│   │   └── test_endpoints.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── cart.controller.js
│   │   ├── order.controller.js
│   │   └── product.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── product.model.js
│   │   └── order.model.js
│   ├── routes/
│   │   └── index.js
│   └── server.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## Installation & Setup Steps

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18+) installed.

### 2. Clone/Copy Project
Open your terminal in the project directory:
```bash
cd ECommerceStore
```

### 3. Install Dependencies
Run the installation command:
```bash
npm install
```

---

## MongoDB Database Seeding

You can seed products to your local MongoDB database. Ensure your MongoDB service is running first.

```bash
npm run seed
```
This will clear the existing database and populate it with 10 default products across categories like Electronics, Fashion, Shoes, and Accessories.

---

## How to Run

### Start the Server
Run the application:
```bash
npm start
```
The server will start on port `3000`. Open your browser and navigate to:
```text
http://localhost:3000
```

### Quick Test Accounts (Mock Mode)
When running without MongoDB (in Mock Mode), you can log in instantly with:
- **Email**: `admin@example.com`
- **Password**: `password`
Or you can simply register a new account on the signup page.

---

## Future Improvements

1. **Persistent Session Store**: Connect sessions to MongoDB (`connect-mongo`) to retain logins across server restarts.
2. **Order History Page**: Dedicate a separate tab/page for orders history rather than rendering at the bottom of the shopping cart page.
3. **Admin Panel**: Build a basic dashboard for product management (CRUD) and order status tracking.
4. **Enhanced Search**: Integrate pagination, sorting, and price range filters.
