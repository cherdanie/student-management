const { validateServiceName } = require('../lib/validation');

describe('validateServiceName', () => {
	it('accepts a valid service name', () => {
		expect(validateServiceName('Registrar').valid).toBe(true);
	});
	it('rejects an empty name', () => {
		expect(validateServiceName('').valid).toBe(false);
	});
	it('rejects a whitespace-only name', () => {
		expect(validateServiceName('   ').valid).toBe(false);
	});
	it('rejects a one-character name', () => {
		expect(validateServiceName('A').valid).toBe(false);
	});
	it('accepts the exact two-character minimum', () => {
		expect(validateServiceName('AB').valid).toBe(true);
	});
	it('accepts the exact 100-character maximum', () => {
		expect(validateServiceName('A'.repeat(100)).valid).toBe(true);
	});
	it('rejects a 101-character name', () => {
		expect(validateServiceName('A'.repeat(101)).valid).toBe(false);
	});
	it('accepts ñ in a name', () => {
		expect(validateServiceName('Niñez').valid).toBe(true);
	});
	it("accepts apostrophes in a name", () => {
		expect(validateServiceName("O'Brien").valid).toBe(true);
	});
	it('trims leading and trailing spaces', () => {
		expect(validateServiceName('  Registrar  ').cleaned).toBe('Registrar');
	});
	it('rejects missing input without crashing', () => {
		expect(validateServiceName(undefined).valid).toBe(false);
	});
	it('returns the required boundary error message', () => {
		expect(validateServiceName('A').errors).toContain('Name must be 2–100 characters.');
	});
});
