require('dotenv').config();

const bcrypt = require('bcryptjs'),
	pool = require('../config/db');

(async () => {
	for (const [name, email, pw, role, num] of [
		['Campus Administrator', 'admin@campus.local', 'admin123', 'admin', null],
		['Cashier Staff', 'staff@campus.local', 'staff123', 'staff', null],
		['Student Affairs Staff', 'studentaffairs@campus.local', 'affairs123', 'staff', null],
		['Demo Student', 'student@campus.local', 'student123', 'student', '2026-0001'],
		['Student Test Two', 'student2@test.local', 'student2pass', 'student', 'TEST-0002'],
		['Demo Registrar', 'registrar@campus.local', 'registrar123', 'registrar', null],
		['Demo Teacher', 'teacher@campus.local', 'teacher123', 'teacher', null],
		['Demo Finance', 'finance@campus.local', 'finance123', 'finance', null],
	]) {
		const hash = await bcrypt.hash(pw, 12);
		await pool.execute(
			'INSERT INTO users(full_name,email,password_hash,role,student_number) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE full_name=VALUES(full_name),password_hash=VALUES(password_hash),role=VALUES(role),student_number=VALUES(student_number),is_active=1',
			[name, email, hash, role, num],
		);
	}

	for (const [code,name,description] of [
		['R','Registrar','Enrollment and academic records'],
		['C','Cashier','Tuition and campus payments'],
		['SA','Student Affairs','Student support and concerns'],
	]) {
		const [[department]] = await pool.execute('SELECT id FROM departments WHERE code=?',[code]);
		await pool.execute(
			'INSERT INTO services(name,description,department_id) VALUES(?,?,?) ON DUPLICATE KEY UPDATE description=VALUES(description),department_id=VALUES(department_id),is_active=1',
			[name,description,department.id],
		);
	}
	const [[cashier]] = await pool.execute("SELECT id FROM departments WHERE code='C'");
	const [[registrar]] = await pool.execute("SELECT id FROM departments WHERE code='R'");
	const [[affairs]] = await pool.execute("SELECT id FROM departments WHERE code='SA'");
	await pool.execute("UPDATE users SET department_id=? WHERE email='staff@campus.local'",[cashier.id]);
	await pool.execute("UPDATE users SET department_id=? WHERE email='registrar@campus.local'",[registrar.id]);
	await pool.execute("UPDATE users SET department_id=? WHERE email='studentaffairs@campus.local'",[affairs.id]);

	for (const [email, firstName, lastName, studentNumber, course, yearLevel] of [
		['student@campus.local', 'Demo', 'Student', '2026-0001', 'BSIT', '1st Year'],
		['student2@test.local', 'Student', 'Test Two', 'TEST-0002', 'BSIT', '1st Year'],
	]) {
		await pool.execute(
			`INSERT INTO student_profiles(user_id,student_number,first_name,last_name,contact_email,course,year_level,enrollment_status)
			 SELECT id,?,?,?,email,?,?,'currently_enrolled' FROM users WHERE email=?
			 ON DUPLICATE KEY UPDATE student_number=VALUES(student_number),first_name=VALUES(first_name),
			 last_name=VALUES(last_name),contact_email=VALUES(contact_email),course=VALUES(course),year_level=VALUES(year_level)`,
			[studentNumber, firstName, lastName, course, yearLevel, email],
		);
	}

	console.log(
		'Seed complete. Demo accounts: admin@campus.local / admin123, staff@campus.local / staff123, studentaffairs@campus.local / affairs123, student@campus.local / student123, student2@test.local / student2pass',
	);
	await pool.end();
})().catch(async (e) => {
	console.error(e);
	await pool.end();
	process.exit(1);
});
