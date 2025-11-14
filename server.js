const express = require('express');
const { Pool } = require('pg'); // 引入 PostgreSQL 客户端
const app = express();
const port = process.env.PORT || 8888;

app.use(express.json());

// 配置 PostgreSQL 连接
const pool = new Pool({
  user: 'postgres', // 替换为你的 PostgreSQL 用户名
  host: 'localhost',
  database: 'todos', // 替换为你的数据库名
  password: 'Thodiwtdi.19', // 替换为你的数据库密码
  port: 5432,
});

// 确保表存在
async function createTableIfNotExists() {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      text VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT FALSE
    );
  `;
  try {
    await pool.query(createTableQuery);
    console.log('Table "todos" is ready!');
  } catch (err) {
    console.error('Error creating table:', err);
  }
}

// 调用函数确保表存在
createTableIfNotExists();

// 获取所有待办事项
app.get('/todos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM todos');
    res.status(200).json(result.rows); // 返回数据库中的所有待办事项
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// 获取特定待办事项
app.get('/todos/:id', async (req, res) => {
  const todoId = parseInt(req.params.id, 10);
  try {
    const result = await pool.query('SELECT * FROM todos WHERE id = $1', [todoId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todo' });
  }
});

// 创建新的待办事项
app.post('/todos', async (req, res) => {
  const { text } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO todos (text, completed) VALUES ($1, $2) RETURNING *',
      [text, false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add todo' });
  }
});

// 删除待办事项
app.delete('/todos/:id', async (req, res) => {
  const todoId = parseInt(req.params.id, 10);
  try {
    const result = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING *', [todoId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
