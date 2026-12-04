const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/assets', express.static('public/assets'));

// Подключение к базе данных
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  database: process.env.DB_NAME,
  ssl: false
});

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'super_secret_key_astro';

// --- АРХИВ АРОМАТОВ ---
app.get('/api/perfumes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM perfumes');
    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка запроса:', err.message);
    res.status(500).send('Ошибка сервера');
  }
});

// --- РЕГИСТРАЦИЯ ---
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hash]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: 'Пользователь уже существует' });
  }
});

// --- ВХОД ---
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Неверный email' });
    
    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Неверный пароль' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// --- КОРЗИНА ---
app.post('/api/cart', async (req, res) => {
  const { userId, perfumeId } = req.body;
  console.log('Adding to cart:', userId, perfumeId); 
  
  try {
    // ВАЖНО: Добавляем quantity = 1 явно
    const result = await pool.query(
      'INSERT INTO cart (user_id, perfume_id, quantity) VALUES ($1, $2, 1) ON CONFLICT (user_id, perfume_id) DO UPDATE SET quantity = cart.quantity + 1 RETURNING *',
      [userId, perfumeId]
    );
    res.json({ success: true, item: result.rows[0] });
  } catch (err) {
    console.error('DB Error:', err.message);
    res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.get('/api/cart/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      'SELECT c.*, p.name, p.price, p.image_url FROM cart c JOIN perfumes p ON c.perfume_id = p.id WHERE c.user_id = $1',
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки корзины' });
  }
});

// Удаление из корзины
app.delete('/api/cart/:userId/:perfumeId', async (req, res) => {
  const { userId, perfumeId } = req.params;
  try {
    await pool.query(
      'DELETE FROM cart WHERE user_id = $1 AND perfume_id = $2',
      [userId, perfumeId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка удаления' });
  }
});

// --- ИЗБРАННОЕ ---
app.post('/api/favorites', async (req, res) => {
  const { userId, perfumeId } = req.body;
  try {
    await pool.query(
      'INSERT INTO favorites (user_id, perfume_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, perfumeId]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Ошибка добавления в избранное:', err);
    res.status(500).json({ error: 'Ошибка при добавлении' });
  }
});

app.get('/api/favorites/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      'SELECT f.*, p.name, p.price, p.image_url FROM favorites f JOIN perfumes p ON f.perfume_id = p.id WHERE f.user_id = $1',
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки избранного' });
  }
});

// Удаление из избранного
app.delete('/api/favorites/:userId/:perfumeId', async (req, res) => {
  const { userId, perfumeId } = req.params;
  try {
    await pool.query(
      'DELETE FROM favorites WHERE user_id = $1 AND perfume_id = $2',
      [userId, perfumeId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка удаления' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Бэкенд запущен на http://localhost:${PORT}`);
});