const r=require('express').Router(),pool=require('../config/db'),{requireRole}=require('../middleware/auth'),ah=require('../middleware/async');
r.get('/',requireRole('staff','registrar'),ah(async(q,s)=>{
 const [services]=await pool.execute(`SELECT sv.id,sv.name,d.name department_name,
 COALESCE(SUM(q.status='waiting'),0) waiting,COALESCE(SUM(q.status='called'),0) called,COALESCE(SUM(q.status='serving'),0) serving
 FROM services sv JOIN departments d ON d.id=sv.department_id LEFT JOIN queue_tickets q ON q.service_id=sv.id AND DATE(q.created_at)=CURDATE()
 WHERE sv.is_active=1 AND sv.department_id=? GROUP BY sv.id,sv.name,d.name ORDER BY sv.name`,[q.session.user.departmentId||0]);
 s.render('staff-dashboard',{title:'Department Queue Dashboard',services,departmentName:services[0]?.department_name||'Assigned Department'});
})); module.exports=r;
