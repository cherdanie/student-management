const r = require('express').Router(),
  pool = require('../config/db'),
  { requireRole } = require('../middleware/auth'),
  { validateServiceName } = require('../lib/validation'),
  ah = require('../middleware/async');
r.get('/', requireRole('admin'), ah(async (q, s) => {
  const [[users], [tickets], [services], [departments]] = await Promise.all([
    pool.execute('SELECT role,COUNT(*) total FROM users WHERE is_active=1 GROUP BY role'),
    pool.execute('SELECT status,COUNT(*) total FROM queue_tickets WHERE DATE(created_at)=CURDATE() GROUP BY status'),
    pool.execute('SELECT COUNT(*) total,COALESCE(SUM(is_active=1),0) active FROM services'),
    pool.execute(`SELECT d.id,d.code,d.name,COUNT(DISTINCT sv.id) service_count,
      COALESCE(SUM(q.status='waiting'),0) waiting,
      COALESCE(SUM(q.status='called'),0) called,
      COALESCE(SUM(q.status='serving'),0) serving,
      COALESCE(SUM(q.status='completed'),0) completed,
      MAX(CASE WHEN q.status IN ('called','serving') THEN q.ticket_number END) now_serving
      FROM departments d LEFT JOIN services sv ON sv.department_id=d.id AND sv.is_active=1
      LEFT JOIN queue_tickets q ON q.service_id=sv.id AND DATE(q.created_at)=CURDATE()
      WHERE d.is_active=1 GROUP BY d.id,d.code,d.name ORDER BY d.name`),
  ]);
  const userCounts = { admin:0, staff:0, student:0, registrar:0, teacher:0, finance:0 };
  const ticketCounts = { waiting:0, called:0, serving:0, completed:0, cancelled:0, no_show:0 };
  users.forEach(x => { if (userCounts[x.role] !== undefined) userCounts[x.role]=x.total; });
  tickets.forEach(x => { if (ticketCounts[x.status] !== undefined) ticketCounts[x.status]=x.total; });
  s.render('admin-dashboard',{title:'Admin Dashboard',userCounts,ticketCounts,services:services[0],departments});
}));
r.get('/services', requireRole('admin'), ah(async (q,s) => {
  const [[services],[departments]] = await Promise.all([pool.execute('SELECT sv.*,d.name department_name FROM services sv JOIN departments d ON d.id=sv.department_id ORDER BY d.name,sv.name'),pool.execute('SELECT id,name FROM departments WHERE is_active=1 ORDER BY name')]);
  s.render('services',{title:'Manage Services',services,departments});
}));
r.post('/services', requireRole('admin'), ah(async (q,s) => {
  const nameResult=validateServiceName(q.body.name), description=String(q.body.description||'').trim(), departmentId=Number(q.body.department_id);
  if (!nameResult.valid) { q.flash('error',nameResult.errors[0]); return s.redirect('/admin/services'); }
  if (description.length>255 || !Number.isInteger(departmentId) || departmentId<1) { q.flash('error','Choose a department and provide a valid description.'); return s.redirect('/admin/services'); }
  const [dept]=await pool.execute('SELECT id FROM departments WHERE id=? AND is_active=1',[departmentId]);
  if (!dept.length) { q.flash('error','Department is unavailable.'); return s.redirect('/admin/services'); }
  try { await pool.execute('INSERT INTO services(name,description,department_id) VALUES(?,?,?)',[nameResult.cleaned,description||null,departmentId]); q.flash('success','Service added.'); }
  catch(e) { if(e.code==='ER_DUP_ENTRY') q.flash('error','Service already exists.'); else throw e; }
  s.redirect('/admin/services');
}));
r.post('/services/:id/toggle', requireRole('admin'), ah(async(q,s)=>{
  await pool.execute('UPDATE services SET is_active=IF(is_active=1,0,1) WHERE id=?',[Number(q.params.id)]);
  q.flash('success','Service availability updated.'); s.redirect('/admin/services');
}));
module.exports=r;
