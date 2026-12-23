const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
	test: {
		environment: 'node',
		globals: true,
		include: ['tests/validation.test.js', 'tests/routes.test.js'],
		setupFiles: ['./tests/setup/load-test-env.js'],
		testTimeout: 10000,
		hookTimeout: 10000,
	},
});
