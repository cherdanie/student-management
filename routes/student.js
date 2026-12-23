const r=require('express').Router(),pool=require('../config/db'),{requireRole}=require('../middleware/auth'),ah=require('../middleware/async');
r.get('/',requireRole('student'),ah(async(q,s)=>{
 const [services]=await pool.execute('SELECT sv.*,d.name department_name,d.code department_code FROM services sv JOIN departments d ON d.id=sv.department_id WHERE sv.is_active=1 ORDER BY d.name,sv.name');
 const [tickets]=await pool.execute(`SELECT q.*,sv.name service_name,d.name department_name FROM queue_tickets q JOIN services sv ON sv.id=q.service_id JOIN departments d ON d.id=sv.department_id WHERE q.student_id=? AND q.status IN ('waiting','called','serving') ORDER BY q.created_at DESC`,[q.session.user.id]);
 s.render('student-dashboard',{title:'Student Dashboard',services,tickets});
}));
r.get('/profile',requireRole('student'),ah(async(q,s)=>{
 const [rows]=await pool.execute(`SELECT sp.*,u.full_name,u.email,u.student_number FROM student_profiles sp JOIN users u ON u.id=sp.user_id WHERE sp.user_id=?`,[q.session.user.id]);
 if(!rows.length){q.flash('error','Your student profile is not available yet.');return s.redirect('/student');}
 s.render('student/profile',{title:'My Student Profile',profile:rows[0]});
})); module.exports=r;
