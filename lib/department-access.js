const pool = require('../config/db');

async function getAllowedServiceIds(user) {
  if (!user) return [];
  if (user.role === 'admin') {
    const [rows] = await pool.execute('SELECT id FROM services WHERE is_active=1');
    return rows.map((row) => row.id);
  }
  if (!user.departmentId) return [];
  const [rows] = await pool.execute(
    'SELECT id FROM services WHERE department_id=? AND is_active=1',
    [user.departmentId],
  );
  return rows.map((row) => row.id);
}

function canAccessDepartment(user, departmentId) {
  return !!user && (user.role === 'admin' || Number(user.departmentId) === Number(departmentId));
}

module.exports = { getAllowedServiceIds, canAccessDepartment };
