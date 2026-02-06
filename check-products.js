import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'database.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Database error:', err);
    process.exit(1);
  }
  console.log('✅ Connected to database');
  checkProducts();
});

const checkProducts = () => {
  db.all('SELECT id, name, image FROM products', (err, rows) => {
    if (err) {
      console.error('❌ Error:', err);
      process.exit(1);
    }

    if (!rows || rows.length === 0) {
      console.log('⚠️  No products found');
      db.close();
      process.exit(0);
    }

    console.log(`📦 Found ${rows.length} products:\n`);
    rows.forEach((row) => {
      console.log(`ID: ${row.id}`);
      console.log(`Name: ${row.name}`);
      console.log(`Image: ${row.image || 'NO IMAGE'}`);
      console.log('---');
    });

    db.close();
  });
};
