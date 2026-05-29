-- ═══════════════════════════════════════════════════
-- FeastFlow Database Schema
-- Engine: SQLite (compatible with MySQL with minor changes)
-- ═══════════════════════════════════════════════════

PRAGMA foreign_keys = ON;

-- ─────────────────────────────────────────
-- USERS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    UNIQUE NOT NULL,
    password   TEXT    NOT NULL,            -- SHA-256 hashed
    phone      TEXT,
    address    TEXT,
    created_at TEXT    DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────
-- RESTAURANTS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurants (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT    NOT NULL,
    cuisine       TEXT,
    rating        REAL    DEFAULT 4.0 CHECK(rating >= 0 AND rating <= 5),
    delivery_time INTEGER DEFAULT 30,       -- minutes
    min_order     REAL    DEFAULT 0,        -- minimum order value in INR
    image_color   TEXT,                     -- hex color for SVG illustration
    is_veg        INTEGER DEFAULT 0,        -- 0=non-veg, 1=pure-veg
    discount      TEXT,                     -- e.g. "20% OFF", "Free Delivery"
    tags          TEXT                      -- comma-separated: "Biryani,Curry,Naan"
);

-- ─────────────────────────────────────────
-- MENU ITEMS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL,
    name          TEXT    NOT NULL,
    description   TEXT,
    price         REAL    NOT NULL CHECK(price > 0),
    category      TEXT,                     -- "Main Course", "Starters", "Drinks", etc.
    is_veg        INTEGER DEFAULT 1,        -- 0=non-veg, 1=veg
    is_bestseller INTEGER DEFAULT 0,        -- 0=no, 1=yes
    image_color   TEXT,                     -- hex color for item card
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- CART TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id  INTEGER NOT NULL,
    item_id  INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
    UNIQUE(user_id, item_id),               -- one row per item per user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- ORDERS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL,
    total_price    REAL    NOT NULL CHECK(total_price > 0),
    status         TEXT    DEFAULT 'placed'
                           CHECK(status IN ('placed','confirmed','preparing','picked_up','delivered','cancelled')),
    address        TEXT    NOT NULL,
    payment_method TEXT    DEFAULT 'card'
                           CHECK(payment_method IN ('card','upi','cod','wallet')),
    created_at     TEXT    DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- ORDER ITEMS TABLE (order line items)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_id  INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    price    REAL    NOT NULL,              -- snapshot of price at time of order
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────
-- INDEXES for performance
-- ─────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_menu_restaurant ON menu_items(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_cart_user       ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user     ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_ord ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_users_email     ON users(email);

-- ─────────────────────────────────────────
-- SAMPLE DATA
-- ─────────────────────────────────────────
INSERT OR IGNORE INTO restaurants (id,name,cuisine,rating,delivery_time,min_order,image_color,is_veg,discount,tags) VALUES
(1,'Spice Garden','North Indian',4.5,25,150,'#FF6B35',0,'20% OFF','Biryani,Curry,Naan'),
(2,'Green Bowl','Healthy & Vegan',4.7,20,100,'#4CAF50',1,'Free Delivery','Salads,Bowls,Smoothies'),
(3,'Dragon Wok','Chinese',4.3,35,120,'#E91E63',0,'30% OFF','Noodles,Dimsum,Rice'),
(4,'Pizza Planet','Italian',4.6,30,200,'#9C27B0',0,'Buy 1 Get 1','Pizza,Pasta,Garlic Bread'),
(5,'Burger Barn','American',4.4,20,150,'#FF9800',0,'15% OFF','Burgers,Fries,Shakes'),
(6,'Sushi Sakura','Japanese',4.8,45,300,'#00BCD4',0,'','Sushi,Ramen,Miso'),
(7,'Dosa Express','South Indian',4.5,20,80,'#FFEB3B',1,'10% OFF','Dosa,Idli,Vada'),
(8,'The Tandoor','Mughlai',4.2,40,200,'#795548',0,'25% OFF','Kebabs,Biryani,Korma');