const r=require('express').Router(), pool=require('../config/db'), {requireRole}=require('../middleware/auth'), ah=require('../middleware/async');
const {makeTicketNumber}=require('../utils/queue');
// Department operators only. Admin uses the all-department overview, not the queue desk.
const staffRoles=['staff','registrar'];
async function serviceForUser(user,serviceId,activeOnly=true){
  const [rows]=await pool.execute(`SELECT s.id,s.department_id,d.code department_code FROM services s JOIN departments d ON d.id=s.department_id WHERE s.id=? ${activeOnly?'AND s.is_active=1':''}`,[serviceId]);
  if(!rows.length) return null;
  if(user.role!=='admin' && Number(user.departmentId)!==Number(rows[0].department_id)) return null;
  return rows[0];
}
r.get('/mine',requireRole('student'),ah(async(q,s)=>{
 const [tickets]=await pool.execute('SELECT q.*,sv.name service_name,d.name department_name FROM queue_tickets q JOIN services sv ON sv.id=q.service_id JOIN departments d ON d.id=sv.department_id WHERE q.student_id=? ORDER BY q.created_at DESC LIMIT 50',[q.session.user.id]);
 s.render('mine',{title:'My Tickets',tickets});
}));
r.post('/join',requireRole('student'),ah(async(q,s)=>{
 const sid=Number(q.body.service_id); if(!Number.isInteger(sid)||sid<1){q.flash('error','Choose a valid service.');return s.redirect('/student');}
 const [sv]=await pool.execute('SELECT sv.id,sv.department_id,d.code FROM services sv JOIN departments d ON d.id=sv.department_id WHERE sv.id=? AND sv.is_active=1',[sid]);
 if(!sv.length){q.flash('error','Service is not available.');return s.redirect('/student');}
 const [ex]=await pool.execute("SELECT id FROM queue_tickets WHERE student_id=? AND service_id=? AND DATE(created_at)=CURDATE() AND status IN ('waiting','called','serving') LIMIT 1",[q.session.user.id,sid]);
 if(ex.length){q.flash('error','You already have an active ticket for this service today.');return s.redirect('/queue/mine');}
 const [cnt]=await pool.execute('SELECT COUNT(*) total FROM queue_tickets q JOIN services sv ON sv.id=q.service_id WHERE sv.department_id=? AND DATE(q.created_at)=CURDATE()',[sv[0].department_id]);
 const no=sv[0].code+String(Number(cnt[0].total)+1).padStart(3,'0');
 await pool.execute('INSERT INTO queue_tickets(ticket_number,student_id,service_id,status) VALUES(?,?,?,?)',[no,q.session.user.id,sid,'waiting']);
 q.flash('success',`Ticket ${no} created.`);s.redirect('/queue/mine');
}));
r.get('/staff',requireRole(...staffRoles),ah(async(q,s)=>{
 let services;
 [services]=await pool.execute('SELECT * FROM services WHERE is_active=1 AND department_id=? ORDER BY name',[q.session.user.departmentId||0]);
 const sid=Number(q.query.service_id||(services[0]&&services[0].id)||0);
 const allowed=services.some(x=>Number(x.id)===sid); let tickets=[];
 if(sid&&allowed) [tickets]=await pool.execute("SELECT q.*,u.full_name,u.student_number,sv.name service_name FROM queue_tickets q JOIN users u ON u.id=q.student_id JOIN services sv ON sv.id=q.service_id WHERE q.service_id=? AND DATE(q.created_at)=CURDATE() ORDER BY FIELD(q.status,'serving','called','waiting','completed','cancelled','no_show'),q.created_at",[sid]);
 s.render('staff',{title:'Queue Desk',services,serviceId:allowed?sid:0,tickets});
}));
r.post('/call-next',requireRole(...staffRoles),ah(async(q,s)=>{
 const sid=Number(q.body.service_id),sv=Number.isInteger(sid)&&sid>0?await serviceForUser(q.session.user,sid):null;
 if(!sv){q.flash('error','You cannot access that department queue.');return s.redirect('/queue/staff');}
 const [next]=await pool.execute("SELECT id FROM queue_tickets WHERE service_id=? AND DATE(created_at)=CURDATE() AND status='waiting' ORDER BY created_at,id LIMIT 1",[sid]);
 if(!next.length){q.flash('error','No waiting students.');return s.redirect('/queue/staff?service_id='+sid);}
 await pool.execute("UPDATE queue_tickets SET status='called',called_at=NOW(),called_by=? WHERE id=? AND status='waiting'",[q.session.user.id,next[0].id]);
 q.flash('success','Next ticket called.');s.redirect('/queue/staff?service_id='+sid);
}));
r.post('/:id/status',requireRole(...staffRoles),ah(async(q,s)=>{
 const id=Number(q.params.id),status=q.body.status;
 if(!Number.isInteger(id)||id<1||!['serving','completed','no_show','cancelled'].includes(status)){q.flash('error','Invalid ticket update.');return s.redirect('/queue/staff');}
 let sql="UPDATE queue_tickets q JOIN services sv ON sv.id=q.service_id SET q.status=? WHERE q.id=? AND q.status IN ('waiting','called','serving') AND sv.department_id=?"; const params=[status,id,q.session.user.departmentId||0];
 const [out]=await pool.execute(sql,params);
 q.flash(out.affectedRows?'success':'error',out.affectedRows?'Ticket status updated.':'Ticket not found or outside your department.');s.redirect('/queue/staff');
}));
r.post('/:id/cancel',requireRole('student'),ah(async(q,s)=>{
 const [out]=await pool.execute("UPDATE queue_tickets SET status='cancelled' WHERE id=? AND student_id=? AND status='waiting'",[Number(q.params.id),q.session.user.id]);
 q.flash(out.affectedRows?'success':'error',out.affectedRows?'Ticket cancelled.':'Only your waiting tickets can be cancelled.');s.redirect('/queue/mine');
}));
module.exports=r;
