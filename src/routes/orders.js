import express from 'express';
import { getAll, getOne, runQuery } from '../database.js';

const router = express.Router();

// GET all orders
router.get('/', async (req, res) => {
  try {
    const orders = await getAll('SELECT * FROM orders ORDER BY createdAt DESC');
    
    // Parse items JSON
    const parsedOrders = orders.map(order => ({
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }));
    
    res.json(parsedOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET single order
router.get('/:id', async (req, res) => {
  try {
    const order = await getOne('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    order.items = order.items ? JSON.parse(order.items) : [];
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// CREATE order
router.post('/', async (req, res) => {
  try {
    const { userId, items, total, customerPhone, customerEmail, shippingAddress } = req.body;

    if (!items || !total) {
      return res.status(400).json({ error: 'Items and total are required' });
    }

    const id = Date.now().toString();
    const itemsJson = JSON.stringify(items);

    const query = `
      INSERT INTO orders (id, userId, items, total, customerPhone, customerEmail, shippingAddress, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    `;

    await runQuery(query, [
      id,
      userId || '',
      itemsJson,
      total,
      customerPhone || '',
      customerEmail || '',
      shippingAddress || ''
    ]);

    const newOrder = await getOne('SELECT * FROM orders WHERE id = ?', [id]);
    newOrder.items = JSON.parse(newOrder.items);
    
    res.status(201).json(newOrder);
    console.log(`✅ Order created: ${id}`);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// UPDATE order status
router.patch('/:id', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const order = await getOne('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await runQuery(
      'UPDATE orders SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [status, req.params.id]
    );

    const updatedOrder = await getOne('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    updatedOrder.items = JSON.parse(updatedOrder.items);
    
    res.json(updatedOrder);
    console.log(`✅ Order ${req.params.id} status updated to: ${status}`);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// DELETE order
router.delete('/:id', async (req, res) => {
  try {
    const order = await getOne('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await runQuery('DELETE FROM orders WHERE id = ?', [req.params.id]);
    res.json({ message: 'Order deleted', id: req.params.id });
    console.log(`✅ Order deleted: ${req.params.id}`);
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

export default router;
