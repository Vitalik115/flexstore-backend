import express from 'express';
import { getAll, getOne, runQuery } from '../database.js';

const router = express.Router();

// GET all users
router.get('/', async (req, res) => {
  try {
    const users = await getAll(`
      SELECT id, email, name, phone, city, country, provider, isVerified, createdAt
      FROM users 
      ORDER BY createdAt DESC
    `);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET single user
router.get('/:id', async (req, res) => {
  try {
    const user = await getOne(
      'SELECT id, email, name, phone, city, country, provider, isVerified, createdAt FROM users WHERE id = ?',
      [req.params.id]
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// DELETE user
router.delete('/:id', async (req, res) => {
  try {
    const user = await getOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await runQuery('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted', id: req.params.id });
    console.log(`✅ User deleted: ${user.email}`);
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get user stats
router.get('/api/users-stats', async (req, res) => {
  try {
    const totalUsers = await getOne('SELECT COUNT(*) as count FROM users');
    const verifiedUsers = await getOne('SELECT COUNT(*) as count FROM users WHERE isVerified = 1');
    const googleUsers = await getOne("SELECT COUNT(*) as count FROM users WHERE provider = 'google'");
    
    res.json({
      total: totalUsers?.count || 0,
      verified: verifiedUsers?.count || 0,
      google: googleUsers?.count || 0,
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
