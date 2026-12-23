const permissions = {
	admin: ['*'],
	registrar: ['students.manage', 'admissions.manage', 'reports.academic'],
	teacher: ['attendance.manage', 'grades.manage', 'assigned_students.view'],
	finance: ['billing.manage', 'payments.manage', 'receipts.manage', 'reports.finance'],
	student: ['own_profile.view', 'own_attendance.view', 'own_grades.view', 'own_finance.view', 'notifications.view', 'queue.manage'],
	staff: ['queue.manage'],
};

function hasPermission(role, permission) {
	const rolePermissions = permissions[role] || [];
	return rolePermissions.includes('*') || rolePermissions.includes(permission);
}

module.exports = { permissions, hasPermission };
