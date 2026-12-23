
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const helmet = require('helmet');
const crypto = require('crypto');
const path = require('path');

const app = express();
const defaultPort = Number(process.env.PORT || 3000);

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
    session({
        key: 'student_queue.sid',
        secret: process.env.SESSION_SECRET || 'development-only-change-me',
        store:
            process.env.NODE_ENV === 'test'
                ? undefined
                : new MySQLStore({
                    host: process.env.DB_HOST || 'localhost',
                    port: Number(process.env.DB_PORT || 3306),
                    user: process.env.DB_USER || 'root',
                    password: process.env.DB_PASSWORD || '',
                    database: process.env.DB_NAME || 'student_queuing_system',
                }),
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 14400000,
        },
    })
);

app.use(flash());

// Make template variables available before CSRF validation.
// This allows the error page to render safely when a CSRF token is missing.
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.successMessages = req.flash('success');
    res.locals.errorMessages = req.flash('error');
    next();
});

app.use((req, res, next) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (
        req.method === 'GET' ||
        req.method === 'HEAD' ||
        req.method === 'OPTIONS'
    ) {
        return next();
    }

    const supplied = String(
        (req.body && req.body._csrf) ||
        req.headers['x-csrf-token'] ||
        ''
    );

    const expected = req.session.csrfToken;

    const valid =
        supplied.length === expected.length &&
        crypto.timingSafeEqual(
            Buffer.from(supplied),
            Buffer.from(expected)
        );

    if (!valid) {
        return res.status(403).render('error', {
            title: 'Invalid request',
            status: 403,
            message: 'The security token is missing or invalid.',
        });
    }

    next();
});

app.get('/', (req, res) =>
    res.redirect(req.session.user ? '/dashboard' : '/login')
);

app.get('/health', (req, res) =>
    res.status(200).json({ status: 'ok' })
);

app.use('/', require('./routes/auth'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/queue', require('./routes/queue'));
app.use('/admin', require('./routes/admin'));
app.use('/staff', require('./routes/staff'));
app.use('/student', require('./routes/student'));
app.use('/registrar', require('./routes/registrar'));

app.use((req, res) =>
    res.status(404).render('error', {
        title: 'Not found',
        status: 404,
        message: 'Page not found.',
    })
);

app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render('error', {
        title: 'Server error',
        status: 500,
        message: 'Unexpected error. Check the terminal.',
    });
});

module.exports = app;
