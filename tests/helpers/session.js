const supertest = require('supertest');

async function extractCsrf(response) {
	const match = response.text.match(/name="_csrf" value="([^"]+)"/);
	if (!match) throw new Error('CSRF token not found in response');
	return match[1];
}

async function login(app, email, password) {
	const agent = supertest.agent(app);
	const loginPage = await agent.get('/login').expect(200);
	const csrfToken = await extractCsrf(loginPage);
	await agent
		.post('/login')
		.type('form')
		.send({ _csrf: csrfToken, email, password })
		.expect(302);
	return { agent, csrfToken };
}

module.exports = { login, extractCsrf };
