import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'database.db');

let db = null;

export const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('✅ Connected to SQLite database');
        createTables()
          .then(resolve)
          .catch(reject);
      }
    });
  });
};

const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Products table
      db.run(
        `CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          price REAL NOT NULL,
          image TEXT,
          images TEXT DEFAULT '[]',
          stock INTEGER DEFAULT 0,
          rating REAL DEFAULT 0,
          reviews INTEGER DEFAULT 0,
          category TEXT,
          isFavorite INTEGER DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err) reject(err);
        }
      );

      // Orders table
      db.run(
        `CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          userId TEXT,
          items TEXT NOT NULL,
          total REAL NOT NULL,
          status TEXT DEFAULT 'pending',
          customerPhone TEXT,
          customerEmail TEXT,
          shippingAddress TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err) reject(err);
        }
      );

      // Users table
      db.run(
        `CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT,
          password TEXT,
          phone TEXT,
          address TEXT,
          city TEXT,
          country TEXT,
          avatar TEXT,
          provider TEXT,
          providerId TEXT,
          isVerified INTEGER DEFAULT 0,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err) reject(err);
        }
      );

      // Insert mock products if table is empty
      db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
        if (row && row.count === 0) {
          insertMockProducts().then(() => {
            // Insert mock users
            insertMockUsers().then(resolve).catch(reject);
          }).catch(reject);
        } else {
          // Still insert mock users if table is empty
          db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
            if (row && row.count === 0) {
              insertMockUsers().then(resolve).catch(reject);
            } else {
              resolve();
            }
          });
        }
      });
    });
  });
};

const insertMockProducts = () => {
  return new Promise((resolve, reject) => {
    const mockProducts = [
      {
        id: '1',
        name: 'iPhone 15 Pro',
        description: 'Latest Apple smartphone with advanced camera',
        price: 999.00,
        image: 'https://via.placeholder.com/300x300?text=iPhone+15+Pro',
        stock: 15,
        rating: 4.9,
        reviews: 2500,
        category: 'Smartphones',
      },
      {
        id: '2',
        name: 'MacBook Pro 16"',
        description: 'Powerful laptop for professionals',
        price: 2499.00,
        image: 'https://via.placeholder.com/300x300?text=MacBook+Pro',
        stock: 8,
        rating: 4.8,
        reviews: 1800,
        category: 'Laptops',
      },
      {
        id: '3',
        name: 'Apple Watch Series 9',
        description: 'Premium smartwatch with advanced features',
        price: 399.00,
        image: 'https://via.placeholder.com/300x300?text=Apple+Watch',
        stock: 20,
        rating: 4.7,
        reviews: 3200,
        category: 'Wearables',
      },
      {
        id: '4',
        name: 'AirPods Pro',
        description: 'Wireless earbuds with noise cancellation',
        price: 249.00,
        image: 'https://via.placeholder.com/300x300?text=AirPods+Pro',
        stock: 35,
        rating: 4.6,
        reviews: 4100,
        category: 'Audio',
      },
      {
        id: '5',
        name: 'iPad Pro 12.9"',
        description: 'Tablet with stunning display and performance',
        price: 1099.00,
        image: 'https://via.placeholder.com/300x300?text=iPad+Pro',
        stock: 12,
        rating: 4.8,
        reviews: 1100,
        category: 'Tablets',
      },
      {
        id: '6',
        name: 'iPad Air',
        description: 'Powerful tablet with M1 chip',
        price: 599.00,
        image: 'https://via.placeholder.com/300x300?text=iPad+Air',
        stock: 18,
        rating: 4.7,
        reviews: 2100,
        category: 'Tablets',
      },
    ];

    let completed = 0;
    mockProducts.forEach((product) => {
      const stmt = db.prepare(
        `INSERT INTO products (id, name, description, price, image, stock, rating, reviews, category)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      stmt.run(
        [
          product.id,
          product.name,
          product.description,
          product.price,
          product.image,
          product.stock,
          product.rating,
          product.reviews,
          product.category,
        ],
        () => {
          completed++;
          if (completed === mockProducts.length) {
            console.log('✅ Mock products inserted');
            resolve();
          }
        }
      );
      stmt.finalize();
    });
  });
};

const insertMockUsers = () => {
  return new Promise((resolve, reject) => {
    const mockUsers = [
      {
        id: 'user_1',
        email: 'ivan.petrov@email.com',
        name: 'Іван Петров',
        phone: '+380671234567',
        city: 'Київ',
        country: 'Україна',
        provider: 'google',
        isVerified: 1,
      },
      {
        id: 'user_2',
        email: 'mariya.shevchenko@email.com',
        name: 'Марія Шевченко',
        phone: '+380672345678',
        city: 'Львів',
        country: 'Україна',
        provider: 'google',
        isVerified: 1,
      },
      {
        id: 'user_3',
        email: 'serhiy.kovalenko@email.com',
        name: 'Сергій Коваленко',
        phone: '+380673456789',
        city: 'Одеса',
        country: 'Україна',
        provider: 'google',
        isVerified: 1,
      },
      {
        id: 'user_4',
        email: 'natalia.bondarenko@email.com',
        name: 'Наталія Бондаренко',
        phone: '+380674567890',
        city: 'Харків',
        country: 'Україна',
        provider: 'email',
        isVerified: 0,
      },
      {
        id: 'user_5',
        email: 'viktor.moroz@email.com',
        name: 'Віктор Мороз',
        phone: '+380675678901',
        city: 'Дніпро',
        country: 'Україна',
        provider: 'google',
        isVerified: 1,
      },
    ];

    let completed = 0;
    const stmt = db.prepare(
      'INSERT INTO users (id, email, name, phone, city, country, provider, isVerified) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );

    mockUsers.forEach((user) => {
      stmt.run([
        user.id,
        user.email,
        user.name,
        user.phone,
        user.city,
        user.country,
        user.provider,
        user.isVerified,
      ], () => {
        completed++;
        if (completed === mockUsers.length) {
          console.log('✅ Mock users inserted');
          resolve();
        }
      });
    });
    stmt.finalize();
  });
};

export const runQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
};

export const getOne = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

export const getAll = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
};
