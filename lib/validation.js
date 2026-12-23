function validateServiceName(input) {
	const cleaned = typeof input === 'string' ? input.trim() : '';
	if (!cleaned) {
		return { valid: false, cleaned, errors: ['Service name is required.'] };
	}
	if (cleaned.length < 2) {
		return { valid: false, cleaned, errors: ['Name must be 2–100 characters.'] };
	}
	if (cleaned.length > 100) {
		return { valid: false, cleaned, errors: ['Name must be 2–100 characters.'] };
	}
	return { valid: true, cleaned, errors: [] };
}

module.exports = { validateServiceName };
