import express from 'express';
import { getAll, getOne, runQuery } from '../database.js';

const router = express.Router();

// GET all products with search, filter, and sort
router.get('/', async (req, res) => {
  try {
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    // Search by name or description
    if (req.query.search) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm);
    }

    // Filter by category
    if (req.query.category && req.query.category !== 'All') {
      query += ' AND category = ?';
      params.push(req.query.category);
    }

    // Sort options
    const sortOption = req.query.sort || 'createdAt_desc';
    if (sortOption === 'price_asc') {
      query += ' ORDER BY price ASC';
    } else if (sortOption === 'price_desc') {
      query += ' ORDER BY price DESC';
    } else if (sortOption === 'name_asc') {
      query += ' ORDER BY name ASC';
    } else if (sortOption === 'rating_desc') {
      query += ' ORDER BY rating DESC';
    } else {
      query += ' ORDER BY createdAt DESC';
    }

    const products = await getAll(query, params);
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET unique categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await getAll('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC');
    const categoryNames = categories.map(c => c.category);
    res.json(['All', ...categoryNames]);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await getOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// CREATE product
router.post('/', async (req, res) => {
  try {
    const { name, description, price, image, images, stock, rating, reviews, category } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const id = Date.now().toString();
    const query = `
      INSERT INTO products (id, name, description, price, image, images, stock, rating, reviews, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await runQuery(query, [
      id,
      name,
      description || '',
      price,
      image || 'https://via.placeholder.com/300x300?text=Product',
      JSON.stringify(images || []),
      stock || 0,
      rating || 0,
      reviews || 0,
      category || 'General',
    ]);

    const newProduct = await getOne('SELECT * FROM products WHERE id = ?', [id]);
    res.status(201).json(newProduct);
    console.log(`✅ Product created: ${name}`);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// UPDATE product
router.put('/:id', async (req, res) => {
  try {
    const { name, description, price, image, images, stock, rating, reviews, category } = req.body;

    const product = await getOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const query = `
      UPDATE products 
      SET name = ?, description = ?, price = ?, image = ?, images = ?, stock = ?, rating = ?, reviews = ?, category = ?, updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await runQuery(query, [
      name || product.name,
      description !== undefined ? description : product.description,
      price || product.price,
      image || product.image,
      images ? JSON.stringify(images) : product.images,
      stock !== undefined ? stock : product.stock,
      rating || product.rating,
      reviews || product.reviews,
      category || product.category,
      req.params.id,
    ]);

    const updatedProduct = await getOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(updatedProduct);
    console.log(`✅ Product updated: ${updatedProduct.name}`);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    const product = await getOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await runQuery('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted', id: req.params.id });
    console.log(`✅ Product deleted: ${product.name}`);
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
