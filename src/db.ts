import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('pizza.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    is_verified INTEGER DEFAULT 1,
    verification_token TEXT,
    reset_token TEXT
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    category TEXT, -- base, sauce, cheese, veggie, meat
    stock INTEGER,
    threshold INTEGER
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    items TEXT, -- JSON string
    total REAL,
    address TEXT,
    status TEXT DEFAULT 'received', -- received, in_kitchen, sent_to_delivery
    payment_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Add address column if it doesn't exist (for existing databases)
try {
  db.exec('ALTER TABLE orders ADD COLUMN address TEXT');
} catch (e) {
  // Column might already exist
}

// Seed inventory if empty
const inventoryCount = db.prepare('SELECT COUNT(*) as count FROM inventory').get() as { count: number };
if (inventoryCount.count === 0) {
  const insert = db.prepare('INSERT INTO inventory (name, category, stock, threshold) VALUES (?, ?, ?, ?)');
  
  // Bases
  insert.run('Thin Crust', 'base', 50, 20);
  insert.run('Thick Crust', 'base', 50, 20);
  insert.run('Cheese Burst', 'base', 50, 20);
  insert.run('Wheat Base', 'base', 50, 20);
  insert.run('Gluten Free', 'base', 50, 20);
  insert.run('Stuffed Crust', 'base', 50, 20);

  // Sauces
  insert.run('Marinara', 'sauce', 100, 30);
  insert.run('Pesto', 'sauce', 100, 30);
  insert.run('BBQ', 'sauce', 100, 30);
  insert.run('White Sauce', 'sauce', 100, 30);
  insert.run('Spicy Tomato', 'sauce', 100, 30);

  // Cheese
  insert.run('Mozzarella', 'cheese', 200, 50);
  insert.run('Cheddar', 'cheese', 200, 50);
  insert.run('Parmesan', 'cheese', 200, 50);

  // Veggies
  insert.run('Mushrooms', 'veggie', 150, 40);
  insert.run('Onions', 'veggie', 150, 40);
  insert.run('Bell Peppers', 'veggie', 150, 40);
  insert.run('Olives', 'veggie', 150, 40);
  insert.run('Jalapenos', 'veggie', 150, 40);
  insert.run('Spinach', 'veggie', 150, 40);

  // Meats
  insert.run('Pepperoni', 'meat', 100, 30);
  insert.run('Chicken', 'meat', 100, 30);
  insert.run('Bacon', 'meat', 100, 30);
}

// Ensure 'Stuffed Crust' exists for existing databases
const stuffedCrust = db.prepare('SELECT * FROM inventory WHERE name = ?').get('Stuffed Crust');
if (!stuffedCrust) {
  db.prepare('INSERT INTO inventory (name, category, stock, threshold) VALUES (?, ?, ?, ?)').run('Stuffed Crust', 'base', 50, 20);
}

export default db;
