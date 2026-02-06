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
  updateProducts();
});

const productImages = {
  'hoodie_1': 'https://images.unsplash.com/photo-1556821552-5f2c8ad93e3b?w=300&h=300&fit=crop',
  'hoodie_2': 'https://images.unsplash.com/photo-1520472619672-5a55ded8d73f?w=300&h=300&fit=crop',
  'hoodie_3': 'https://images.unsplash.com/photo-1578932750294-708ed2055b3b?w=300&h=300&fit=crop',
  'jeans_1': 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=300&h=300&fit=crop',
  'jeans_2': 'https://images.unsplash.com/photo-1505521585163-6ecca07b963f?w=300&h=300&fit=crop',
  'jeans_3': 'https://images.unsplash.com/photo-1584195592207-68dcbce11e6c?w=300&h=300&fit=crop',
  'shirt_1': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
  'shirt_2': 'https://images.unsplash.com/photo-1551028719-00167b16ebc5?w=300&h=300&fit=crop',
  'shirt_3': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=300&h=300&fit=crop',
};

const updateProducts = () => {
  db.all('SELECT id, name FROM products', (err, rows) => {
    if (err) {
      console.error('❌ Error fetching products:', err);
      process.exit(1);
    }

    if (!rows || rows.length === 0) {
      console.log('⚠️  No products found in database');
      db.close();
      process.exit(0);
    }

    console.log(`📦 Found ${rows.length} products\n`);
    
    let updated = 0;
    rows.forEach((row) => {
      const imageUrl = productImages[row.id] || 
        `https://via.placeholder.com/300?text=${encodeURIComponent(row.name)}`;
      
      db.run(
        'UPDATE products SET image = ? WHERE id = ?',
        [imageUrl, row.id],
        (err) => {
          if (err) {
            console.error(`❌ Error updating ${row.name}:`, err);
          } else {
            console.log(`✅ Updated: ${row.name}`);
            updated++;
          }
          
          if (updated === rows.length) {
            console.log(`\n✨ Оновлено ${updated} товарів з фото!`);
            db.close();
            process.exit(0);
          }
        }
      );
    });
  });
};
