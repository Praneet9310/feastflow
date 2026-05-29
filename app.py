"""
FeastFlow - Food Ordering System Backend
Stack: FastAPI + SQLite + JWT Authentication
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import sqlite3, hashlib, jwt, datetime, os, json

SECRET_KEY = "feastflow_secret_2025"
ALGORITHM  = "HS256"
DB_PATH    = "feastflow.db"

app = FastAPI(title="FeastFlow API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

def create_token(user_id: int, email: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        return int(payload["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT    NOT NULL,
    email    TEXT    UNIQUE NOT NULL,
    password TEXT    NOT NULL,
    phone    TEXT,
    address  TEXT,
    created_at TEXT  DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS restaurants (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    cuisine     TEXT,
    rating      REAL    DEFAULT 4.0,
    delivery_time INTEGER DEFAULT 30,
    min_order   REAL    DEFAULT 0,
    image_color TEXT,
    is_veg      INTEGER DEFAULT 0,
    discount    TEXT,
    tags        TEXT
);

CREATE TABLE IF NOT EXISTS menu_items (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
    name          TEXT    NOT NULL,
    description   TEXT,
    price         REAL    NOT NULL,
    category      TEXT,
    is_veg        INTEGER DEFAULT 1,
    is_bestseller INTEGER DEFAULT 0,
    image_color   TEXT
);

CREATE TABLE IF NOT EXISTS cart (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id  INTEGER NOT NULL REFERENCES users(id),
    item_id  INTEGER NOT NULL REFERENCES menu_items(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    UNIQUE(user_id, item_id)
);

CREATE TABLE IF NOT EXISTS orders (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    total_price REAL    NOT NULL,
    status      TEXT    DEFAULT 'placed',
    address     TEXT,
    payment_method TEXT DEFAULT 'card',
    created_at  TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id   INTEGER NOT NULL REFERENCES orders(id),
    item_id    INTEGER NOT NULL REFERENCES menu_items(id),
    quantity   INTEGER NOT NULL,
    price      REAL    NOT NULL
);
"""

SEED_DATA = """
INSERT OR IGNORE INTO restaurants (id,name,cuisine,rating,delivery_time,min_order,image_color,is_veg,discount,tags) VALUES
(1,'Spice Garden','North Indian',4.5,25,150,'#FF6B35',0,'20% OFF','Biryani,Curry,Naan'),
(2,'Green Bowl','Healthy & Vegan',4.7,20,100,'#4CAF50',1,'Free Delivery','Salads,Bowls,Smoothies'),
(3,'Dragon Wok','Chinese',4.3,35,120,'#E91E63',0,'30% OFF','Noodles,Dimsum,Rice'),
(4,'Pizza Planet','Italian',4.6,30,200,'#9C27B0',0,'Buy 1 Get 1','Pizza,Pasta,Garlic Bread'),
(5,'Burger Barn','American',4.4,20,150,'#FF9800',0,'15% OFF','Burgers,Fries,Shakes'),
(6,'Sushi Sakura','Japanese',4.8,45,300,'#00BCD4',0,'','Sushi,Ramen,Miso'),
(7,'Dosa Express','South Indian',4.5,20,80,'#FFEB3B',1,'10% OFF','Dosa,Idli,Vada'),
(8,'The Tandoor','Mughlai',4.2,40,200,'#795548',0,'25% OFF','Kebabs,Biryani,Korma');

INSERT OR IGNORE INTO menu_items (id,restaurant_id,name,description,price,category,is_veg,is_bestseller,image_color) VALUES
-- Spice Garden
(1,1,'Butter Chicken','Creamy tomato-based curry with tender chicken',320,'Main Course',0,1,'#FF8C42'),
(2,1,'Dal Makhani','Slow-cooked black lentils in butter and cream',220,'Main Course',1,0,'#8B4513'),
(3,1,'Paneer Tikka','Grilled cottage cheese with spices',280,'Starters',1,1,'#FFA500'),
(4,1,'Chicken Biryani','Fragrant basmati rice with spiced chicken',380,'Rice',0,1,'#DAA520'),
(5,1,'Naan Bread','Soft leavened flatbread from tandoor',60,'Breads',1,0,'#DEB887'),
-- Green Bowl
(6,2,'Acai Power Bowl','Acai base with granola, berries and honey',350,'Bowls',1,1,'#9C27B0'),
(7,2,'Caesar Salad','Romaine lettuce, croutons, parmesan',250,'Salads',1,0,'#8BC34A'),
(8,2,'Green Detox Smoothie','Spinach, apple, ginger, lemon',180,'Drinks',1,1,'#4CAF50'),
(9,2,'Quinoa Buddha Bowl','Quinoa with roasted veggies and tahini',320,'Bowls',1,0,'#FF9800'),
-- Dragon Wok
(10,3,'Kung Pao Chicken','Spicy stir-fried chicken with peanuts',340,'Main Course',0,1,'#FF5722'),
(11,3,'Veg Hakka Noodles','Stir-fried noodles with vegetables',220,'Noodles',1,0,'#FFC107'),
(12,3,'Dimsums (6pc)','Steamed dumplings with dipping sauce',280,'Starters',0,1,'#E91E63'),
(13,3,'Fried Rice','Wok-tossed rice with egg and veggies',200,'Rice',0,0,'#FF9800'),
-- Pizza Planet
(14,4,'Margherita Pizza','Classic tomato, mozzarella, basil',350,'Pizza',1,0,'#F44336'),
(15,4,'BBQ Chicken Pizza','Smoky BBQ sauce with grilled chicken',450,'Pizza',0,1,'#FF5722'),
(16,4,'Pasta Arrabiata','Penne in spicy tomato sauce',280,'Pasta',1,0,'#E91E63'),
(17,4,'Garlic Bread','Toasted bread with garlic butter',120,'Sides',1,0,'#FF9800'),
-- Burger Barn
(18,5,'Classic Smash Burger','Double smash patty with secret sauce',320,'Burgers',0,1,'#FF6B35'),
(19,5,'Crispy Chicken Burger','Buttermilk fried chicken, coleslaw',280,'Burgers',0,0,'#FFA000'),
(20,5,'Loaded Fries','Crispy fries with cheese sauce and jalapenos',180,'Sides',1,1,'#FFCA28'),
(21,5,'Chocolate Shake','Thick creamy chocolate milkshake',150,'Drinks',1,0,'#5D4037'),
-- Sushi Sakura
(22,6,'Salmon Nigiri (6pc)','Fresh salmon over seasoned rice',480,'Sushi',0,1,'#FF7043'),
(23,6,'Dragon Roll','Avocado, cucumber, shrimp tempura',520,'Rolls',0,1,'#00ACC1'),
(24,6,'Tonkotsu Ramen','Rich pork bone broth with noodles',420,'Ramen',0,0,'#8D6E63'),
(25,6,'Miso Soup','Traditional Japanese miso with tofu',120,'Soups',1,0,'#A1887F'),
-- Dosa Express
(26,7,'Masala Dosa','Crispy dosa with spiced potato filling',120,'Dosa',1,1,'#FDD835'),
(27,7,'Rava Idli (3pc)','Soft semolina idlis with sambar',100,'Idli',1,0,'#FFFFFF'),
(28,7,'Medu Vada (2pc)','Crispy lentil donuts with coconut chutney',90,'Vada',1,0,'#8D6E63'),
(29,7,'Filter Coffee','Traditional South Indian filter coffee',60,'Drinks',1,1,'#4E342E'),
-- The Tandoor
(30,8,'Seekh Kebab','Minced lamb kebabs from tandoor',380,'Kebabs',0,1,'#BF360C'),
(31,8,'Chicken Tikka','Marinated chicken grilled in tandoor',350,'Starters',0,1,'#FF7043'),
(32,8,'Mutton Biryani','Slow-cooked mutton in aromatic rice',480,'Biryani',0,1,'#6D4C41'),
(33,8,'Shahi Paneer','Cottage cheese in rich cream gravy',300,'Main Course',1,0,'#FFA726');
"""

def init_db():
    db = get_db()
    db.executescript(SCHEMA)
    db.executescript(SEED_DATA)
    db.commit()
    db.close()

init_db()

class RegisterSchema(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None

class LoginSchema(BaseModel):
    email: str
    password: str

class CartItemSchema(BaseModel):
    item_id: int
    quantity: int

class OrderSchema(BaseModel):
    address: str
    payment_method: str = "card"

class ProfileUpdateSchema(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

@app.post("/register")
def register(data: RegisterSchema):
    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email=?", (data.email,)).fetchone()
    if existing:
        raise HTTPException(400, "Email already registered")
    db.execute(
        "INSERT INTO users (name,email,password,phone) VALUES (?,?,?,?)",
        (data.name, data.email, hash_password(data.password), data.phone)
    )
    db.commit()
    user = db.execute("SELECT * FROM users WHERE email=?", (data.email,)).fetchone()
    token = create_token(user["id"], user["email"])
    db.close()
    return {"token": token, "user": {"id": user["id"], "name": user["name"], "email": user["email"]}}

@app.post("/login")
def login(data: LoginSchema):
    db = get_db()
    user = db.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (data.email, hash_password(data.password))
    ).fetchone()
    db.close()
    if not user:
        raise HTTPException(401, "Invalid credentials")
    token = create_token(user["id"], user["email"])
    return {"token": token, "user": {"id": user["id"], "name": user["name"], "email": user["email"]}}

@app.get("/restaurants")
def get_restaurants(search: Optional[str] = None, veg: Optional[bool] = None, min_rating: Optional[float] = None):
    db = get_db()
    query = "SELECT * FROM restaurants WHERE 1=1"
    params = []
    if search:
        query += " AND (name LIKE ? OR cuisine LIKE ? OR tags LIKE ?)"
        s = f"%{search}%"
        params += [s, s, s]
    if veg is not None:
        query += " AND is_veg=?"
        params.append(1 if veg else 0)
    if min_rating:
        query += " AND rating>=?"
        params.append(min_rating)
    rows = db.execute(query, params).fetchall()
    db.close()
    return [dict(r) for r in rows]

@app.get("/restaurants/{restaurant_id}")
def get_restaurant(restaurant_id: int):
    db = get_db()
    r = db.execute("SELECT * FROM restaurants WHERE id=?", (restaurant_id,)).fetchone()
    if not r:
        raise HTTPException(404, "Restaurant not found")
    menu = db.execute("SELECT * FROM menu_items WHERE restaurant_id=?", (restaurant_id,)).fetchall()
    db.close()
    result = dict(r)
    result["menu"] = [dict(m) for m in menu]
    return result

@app.get("/menu/{restaurant_id}")
def get_menu(restaurant_id: int):
    db = get_db()
    items = db.execute("SELECT * FROM menu_items WHERE restaurant_id=?", (restaurant_id,)).fetchall()
    db.close()
    return [dict(i) for i in items]

@app.get("/cart")
def get_cart(user_id: int = Depends(verify_token)):
    db = get_db()
    items = db.execute("""
        SELECT c.id, c.quantity, m.id as item_id, m.name, m.price, m.description,
               m.is_veg, m.image_color, m.category, r.name as restaurant_name, r.id as restaurant_id
        FROM cart c
        JOIN menu_items m ON c.item_id = m.id
        JOIN restaurants r ON m.restaurant_id = r.id
        WHERE c.user_id=?
    """, (user_id,)).fetchall()
    db.close()
    return [dict(i) for i in items]

@app.post("/cart")
def add_to_cart(data: CartItemSchema, user_id: int = Depends(verify_token)):
    db = get_db()
    item = db.execute("SELECT id FROM menu_items WHERE id=?", (data.item_id,)).fetchone()
    if not item:
        raise HTTPException(404, "Item not found")
    if data.quantity <= 0:
        db.execute("DELETE FROM cart WHERE user_id=? AND item_id=?", (user_id, data.item_id))
    else:
        db.execute("""
            INSERT INTO cart (user_id, item_id, quantity) VALUES (?,?,?)
            ON CONFLICT(user_id, item_id) DO UPDATE SET quantity=excluded.quantity
        """, (user_id, data.item_id, data.quantity))
    db.commit()
    db.close()
    return {"success": True}

@app.delete("/cart/{item_id}")
def remove_from_cart(item_id: int, user_id: int = Depends(verify_token)):
    db = get_db()
    db.execute("DELETE FROM cart WHERE user_id=? AND item_id=?", (user_id, item_id))
    db.commit()
    db.close()
    return {"success": True}

@app.delete("/cart")
def clear_cart(user_id: int = Depends(verify_token)):
    db = get_db()
    db.execute("DELETE FROM cart WHERE user_id=?", (user_id,))
    db.commit()
    db.close()
    return {"success": True}

@app.post("/order")
def place_order(data: OrderSchema, user_id: int = Depends(verify_token)):
    db = get_db()
    cart_items = db.execute("""
        SELECT c.quantity, m.price, m.id as item_id
        FROM cart c JOIN menu_items m ON c.item_id=m.id
        WHERE c.user_id=?
    """, (user_id,)).fetchall()
    if not cart_items:
        raise HTTPException(400, "Cart is empty")
    total = sum(i["quantity"] * i["price"] for i in cart_items)
    total = round(total + 40 + total * 0.05, 2)
    cur = db.execute(
        "INSERT INTO orders (user_id, total_price, status, address, payment_method) VALUES (?,?,?,?,?)",
        (user_id, total, "placed", data.address, data.payment_method)
    )
    order_id = cur.lastrowid
    for item in cart_items:
        db.execute(
            "INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?,?,?,?)",
            (order_id, item["item_id"], item["quantity"], item["price"])
        )
    db.execute("DELETE FROM cart WHERE user_id=?", (user_id,))
    db.commit()
    db.close()
    return {"order_id": order_id, "total": total, "status": "placed"}

@app.get("/orders")
def get_orders(user_id: int = Depends(verify_token)):
    db = get_db()
    orders = db.execute(
        "SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC", (user_id,)
    ).fetchall()
    result = []
    for o in orders:
        o_dict = dict(o)
        items = db.execute("""
            SELECT oi.quantity, oi.price, m.name, m.is_veg, r.name as restaurant_name
            FROM order_items oi
            JOIN menu_items m ON oi.item_id=m.id
            JOIN restaurants r ON m.restaurant_id=r.id
            WHERE oi.order_id=?
        """, (o["id"],)).fetchall()
        o_dict["items"] = [dict(i) for i in items]
        result.append(o_dict)
    db.close()
    return result

@app.get("/profile")
def get_profile(user_id: int = Depends(verify_token)):
    db = get_db()
    u = db.execute("SELECT id,name,email,phone,address,created_at FROM users WHERE id=?", (user_id,)).fetchone()
    db.close()
    if not u:
        raise HTTPException(404, "User not found")
    return dict(u)

@app.put("/profile")
def update_profile(data: ProfileUpdateSchema, user_id: int = Depends(verify_token)):
    db = get_db()
    if data.name:
        db.execute("UPDATE users SET name=? WHERE id=?", (data.name, user_id))
    if data.phone:
        db.execute("UPDATE users SET phone=? WHERE id=?", (data.phone, user_id))
    if data.address:
        db.execute("UPDATE users SET address=? WHERE id=?", (data.address, user_id))
    db.commit()
    db.close()
    return {"success": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)