const r = require('express').Router(),
	pool = require('../config/db'),
	{ requireRole } = require('../middleware/auth'),
	ah = require('../middleware/async');

const enrollmentStatuses = ['applicant', 'prospect', 'admitted', 'currently_enrolled', 'graduated', 'inactive', 'withdrawn'];

r.get(
	'/students',
	requireRole('admin', 'registrar'),
	ah(async (q, s) => {
		const search = String(q.query.q || '').trim();
		const course = String(q.query.course || '').trim();
		const conditions = [];
		const params = [];

		if (search) {
			conditions.push("(u.full_name LIKE ? OR u.email LIKE ? OR sp.student_number LIKE ?)");
			const term = `%${search}%`;
			params.push(term, term, term);
		}
		if (course) {
			conditions.push('sp.course LIKE ?');
			params.push(`%${course}%`);
		}

		const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
		const [students] = await pool.execute(
			`SELECT sp.*,u.full_name,u.email,u.role,u.is_active
			 FROM student_profiles sp
			 JOIN users u ON u.id=sp.user_id
			 ${where}
			 ORDER BY u.full_name
			 LIMIT 200`,
			params,
		);
		s.render('registrar/students', { title: 'Student Records', students, search, course });
	}),
);

r.get(
	'/students/:id',
	requireRole('admin', 'registrar'),
	ah(async (q, s) => {
		const id = Number(q.params.id);
		if (!Number.isInteger(id) || id < 1) return s.status(404).render('error', { title: 'Not found', status: 404, message: 'Student record not found.' });
		const [rows] = await pool.execute(
			`SELECT sp.*,u.full_name,u.email,u.role,u.is_active
			 FROM student_profiles sp JOIN users u ON u.id=sp.user_id
			 WHERE sp.id=?`,
			[id],
		);
		if (!rows.length) return s.status(404).render('error', { title: 'Not found', status: 404, message: 'Student record not found.' });
		const [history] = await pool.execute(
			`SELECT sph.*,u.full_name changed_by_name
			 FROM student_profile_history sph
			 LEFT JOIN users u ON u.id=sph.changed_by
			 WHERE sph.student_profile_id=? ORDER BY sph.changed_at DESC LIMIT 50`,
			[id],
		);
		s.render('registrar/student-detail', { title: 'Student Profile', student: rows[0], history, enrollmentStatuses });
	}),
);

r.post(
	'/students/:id',
	requireRole('admin', 'registrar'),
	ah(async (q, s) => {
		const id = Number(q.params.id);
		const studentNumber = String(q.body.student_number || '').trim();
		const firstName = String(q.body.first_name || '').trim();
		const lastName = String(q.body.last_name || '').trim();
		const middleName = String(q.body.middle_name || '').trim();
		const contactEmail = String(q.body.contact_email || '').trim().toLowerCase();
		const phone = String(q.body.phone || '').trim();
		const address = String(q.body.address || '').trim();
		const birthDate = String(q.body.birth_date || '').trim();
		const sex = String(q.body.sex || '').trim();
		const course = String(q.body.course || '').trim();
		const yearLevel = String(q.body.year_level || '').trim();
		const enrollmentStatus = String(q.body.enrollment_status || '');

		if (!Number.isInteger(id) || id < 1) {
			q.flash('error', 'Invalid student record.');
			return s.redirect('/registrar/students');
		}
		if (!firstName || !lastName || studentNumber.length > 40) {
			q.flash('error', 'First name, last name, and a valid student number are required.');
			return s.redirect(`/registrar/students/${id}`);
		}
		if (!enrollmentStatuses.includes(enrollmentStatus)) {
			q.flash('error', 'Choose a valid enrollment status.');
			return s.redirect(`/registrar/students/${id}`);
		}

		const connection = await pool.getConnection();
		try {
			await connection.beginTransaction();
			const [rows] = await connection.execute(
				'SELECT user_id FROM student_profiles WHERE id=?',
				[id],
			);
			if (!rows.length) {
				await connection.rollback();
				q.flash('error', 'Student record not found.');
				return s.redirect('/registrar/students');
			}
			await connection.execute(
				`UPDATE student_profiles SET student_number=?,first_name=?,last_name=?,middle_name=?,
				 contact_email=?,phone=?,address=?,birth_date=?,sex=?,course=?,year_level=?,enrollment_status=?
				 WHERE id=?`,
				[studentNumber || null, firstName, lastName, middleName || null, contactEmail || null, phone || null,
					address || null, birthDate || null, sex || null, course || null, yearLevel || null, enrollmentStatus, id],
			);
			await connection.execute(
				'UPDATE users SET student_number=? WHERE id=?',
				[studentNumber || null, rows[0].user_id],
			);
			await connection.execute(
				'INSERT INTO student_profile_history(student_profile_id,changed_by,change_summary) VALUES(?,?,?)',
				[id, q.session.user.id, 'Student profile information updated'],
			);
			await connection.execute(
				'INSERT INTO audit_logs(user_id,action,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?)',
				[q.session.user.id, 'student_profile.update', 'student_profile', String(id), 'Student profile updated', q.ip],
			);
			await connection.commit();
			q.flash('success', 'Student profile updated.');
		} catch (error) {
			await connection.rollback();
			if (error.code === 'ER_DUP_ENTRY') q.flash('error', 'That student number is already in use.');
			else throw error;
		} finally {
			connection.release();
		}
		s.redirect(`/registrar/students/${id}`);
	}),
);

module.exports = r;
