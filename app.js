require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_management'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
  console.log('Connected to MySQL');
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function validateStudent(body) {
  const student = {
    student_id: String(body.student_id || '').trim(),
    first_name: String(body.first_name || '').trim(),
    last_name: String(body.last_name || '').trim(),
    course: String(body.course || '').trim(),
    year_level: Number(body.year_level),
    email: String(body.email || '').trim()
  };

  if (!student.student_id || !student.first_name || !student.last_name ||
      !student.course || !student.email || !body.year_level) {
    return { error: 'Please complete all required fields.' };
  }
  if (!Number.isInteger(student.year_level) || student.year_level < 1 || student.year_level > 5) {
    return { error: 'Year level must be a whole number from 1 to 5.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
    return { error: 'Please enter a valid email address.' };
  }
  return { student };
}

app.get('/', (req, res) => {
  const sql = 'SELECT * FROM students ORDER BY id DESC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error while loading students.');
    }
    res.render('index', { students: results, keyword: '', error: '', success: '' });
  });
});

app.get('/students/search', (req, res) => {
  const keyword = String(req.query.keyword || '').trim();
  const searchValue = `%${keyword}%`;
  const sql = `SELECT * FROM students
    WHERE student_id LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR course LIKE ?
    ORDER BY id DESC`;
  db.query(sql, [searchValue, searchValue, searchValue, searchValue], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Search error.');
    }
    res.render('index', { students: results, keyword, error: '', success: '' });
  });
});

app.get('/students/add', (req, res) => {
  res.render('add', { error: '', student: {} });
});

app.post('/students/add', (req, res) => {
  const checked = validateStudent(req.body);
  if (checked.error) return res.status(400).render('add', { error: checked.error, student: req.body });

  const s = checked.student;
  const sql = `INSERT INTO students
    (student_id, first_name, last_name, course, year_level, email)
    VALUES (?, ?, ?, ?, ?, ?)`;
  db.query(sql, [s.student_id, s.first_name, s.last_name, s.course, s.year_level, s.email], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).render('add', { error: 'That Student ID already exists. Use a unique Student ID.', student: req.body });
      }
      console.error(err);
      return res.status(500).render('add', { error: 'Unable to save student. Please check the database and try again.', student: req.body });
    }
    res.redirect('/');
  });
});

app.get('/students/edit/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).send('Invalid student ID.');
  db.query('SELECT * FROM students WHERE id = ?', [id], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error.');
    }
    if (!rows.length) return res.status(404).send('Student not found.');
    res.render('edit', { student: rows[0], error: '' });
  });
});

app.post('/students/edit/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).send('Invalid student ID.');
  const checked = validateStudent(req.body);
  if (checked.error) {
    return res.status(400).render('edit', {
      error: checked.error,
      student: { ...req.body, id }
    });
  }

  const s = checked.student;
  const sql = `UPDATE students SET student_id = ?, first_name = ?, last_name = ?,
    course = ?, year_level = ?, email = ? WHERE id = ?`;
  db.query(sql, [s.student_id, s.first_name, s.last_name, s.course, s.year_level, s.email, id], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).render('edit', {
          error: 'That Student ID already belongs to another student.',
          student: { ...s, id }
        });
      }
      console.error(err);
      return res.status(500).send('Unable to update student.');
    }
    if (!result.affectedRows) return res.status(404).send('Student not found.');
    res.redirect('/');
  });
});

app.post('/students/delete/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).send('Invalid student ID.');
  db.query('DELETE FROM students WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Unable to delete student.');
    }
    if (!result.affectedRows) return res.status(404).send('Student not found.');
    res.redirect('/');
  });
});

app.use((req, res) => res.status(404).send('Page not found.'));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
