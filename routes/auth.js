
const r = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const asyncH = require('../middleware/async');

async function recordAuthenticationActivity(q, userId, email, action) {
  await pool.execute(
    'INSERT INTO authentication_activity(user_id,email,action,ip_address,user_agent) VALUES(?,?,?,?,?)',
    [userId || null, email, action, q.ip, String(q.get('user-agent') || '').slice(0, 255)]
  );
}

r.get('/login', (q, s) => s.render('login', { title: 'Log in' }));
r.get('/register', (q, s) => s.render('register', { title: 'Create account' }));

r.post('/register', asyncH(async (q, s) => {
  const fullName = String(q.body.full_name || '').trim();
  const email = String(q.body.email || '').trim().toLowerCase();
  const studentNumber = String(q.body.student_number || '').trim();
  const password = String(q.body.password || '');

  if (!fullName || !email || !password) {
    q.flash('error', 'Full name, email, and password are required.');
    return s.redirect('/register');
  }

  if (password.length < 8) {
    q.flash('error', 'Password must be at least 8 characters.');
    return s.redirect('/register');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [inserted] = await pool.execute(
    'INSERT INTO users(full_name,email,password_hash,role,student_number) VALUES(?,?,?,?,?)',
    [fullName, email, passwordHash, 'student', studentNumber || null]
  );

  const parts = fullName.split(/\s+/);
  await pool.execute(
    `INSERT INTO student_profiles(user_id,student_number,first_name,last_name,contact_email,enrollment_status)
     VALUES(?,?,?,?,?,?)`,
    [inserted.insertId, studentNumber || null, parts.shift() || null,
      parts.join(' ') || null, email, 'currently_enrolled']
  );

  q.flash('success', 'Account created. You can now log in.');
  s.redirect('/login');
}));

r.post('/login', asyncH(async (q, s) => {
  const email = String(q.body.email || '').trim().toLowerCase();
  const pass = String(q.body.password || '');

  if (!email || !pass) {
    q.flash('error', 'Email and password are required.');
    return s.redirect('/login');
  }

  const [users] = await pool.execute(
    'SELECT id,full_name,email,password_hash,role,student_number,department_id FROM users WHERE email=? AND is_active=1',
    [email]
  );

  if (!users.length || !(await bcrypt.compare(pass, users[0].password_hash))) {
    await recordAuthenticationActivity(q, users[0] && users[0].id, email, 'login_failed');
    q.flash('error', 'Invalid email or password.');
    return s.redirect('/login');
  }

  const user = users[0];
  await recordAuthenticationActivity(q, user.id, email, 'login_success');

  q.session.regenerate((err) => {
    if (err) return s.status(500).send('Session error');

    q.session.user = {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      studentNumber: user.student_number,
      departmentId: user.department_id
    };

    console.log('LOGIN SESSION:', q.session.user);

    q.session.save((e) => {
      if (e) return s.status(500).send('Session save error');
      s.redirect('/dashboard');
    });
  });
}));

r.post('/logout', asyncH(async (q, s) => {
  const user = q.session.user;
  await recordAuthenticationActivity(q, user && user.id, user && user.email, 'logout');

  q.session.destroy(() => {
    s.clearCookie('student_queue.sid');
    s.redirect('/login');
  });
}));

module.exports = r;
