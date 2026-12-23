require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env.test') });

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetTestDatabase() {
    if (process.env.DB_NAME !== 'student_queuing_system_test') {
        throw new Error('Refusing to reset: DB_NAME must be student_queuing_system_test');
    }

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME
    });

    try {
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        for (const table of [
            'student_profile_history', 'authentication_activity', 'audit_logs',
            'student_profiles', 'queue_tickets', 'services', 'users', 'departments'
        ]) {
            await connection.query(`DROP TABLE IF EXISTS \`${table}\``);
        }
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        await connection.query(`
            CREATE TABLE departments (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(10) NOT NULL UNIQUE,
                name VARCHAR(100) NOT NULL UNIQUE,
                is_active TINYINT(1) NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        await connection.query(
            "INSERT INTO departments(code,name) VALUES ('C','Cashier'),('R','Registrar'),('SA','Student Affairs')"
        );

        await connection.query(`
            CREATE TABLE users (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(190) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM ('admin','staff','student','registrar','teacher','finance') NOT NULL DEFAULT 'student',
                department_id INT UNSIGNED NULL,
                student_number VARCHAR(40) NULL UNIQUE,
                is_active TINYINT(1) NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (department_id) REFERENCES departments(id)
            )
        `);
        await connection.query(`
            CREATE TABLE services (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                department_id INT UNSIGNED NOT NULL,
                name VARCHAR(100) NOT NULL UNIQUE,
                description VARCHAR(255),
                is_active TINYINT(1) NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (department_id) REFERENCES departments(id)
            )
        `);
        await connection.query(`
            CREATE TABLE queue_tickets (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                ticket_number VARCHAR(20) NOT NULL,
                student_id INT UNSIGNED NOT NULL,
                service_id INT UNSIGNED NOT NULL,
                status ENUM ('waiting','called','serving','completed','cancelled','no_show') NOT NULL DEFAULT 'waiting',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                called_at DATETIME NULL,
                called_by INT UNSIGNED NULL,
                FOREIGN KEY (student_id) REFERENCES users(id),
                FOREIGN KEY (service_id) REFERENCES services(id),
                FOREIGN KEY (called_by) REFERENCES users(id),
                INDEX idx_service_created (service_id, created_at, status),
                INDEX idx_student_created (student_id, created_at)
            )
        `);
        await connection.query(`
            CREATE TABLE student_profiles (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id INT UNSIGNED NOT NULL UNIQUE,
                student_number VARCHAR(40) NULL UNIQUE,
                first_name VARCHAR(60), last_name VARCHAR(60), middle_name VARCHAR(60),
                contact_email VARCHAR(190), phone VARCHAR(40), address VARCHAR(255),
                birth_date DATE NULL, sex VARCHAR(30), course VARCHAR(120), year_level VARCHAR(30),
                enrollment_status ENUM ('applicant','prospect','admitted','currently_enrolled','graduated','inactive','withdrawn') NOT NULL DEFAULT 'currently_enrolled',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        await connection.query(`
            CREATE TABLE student_profile_history (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                student_profile_id INT UNSIGNED NOT NULL,
                changed_by INT UNSIGNED NULL,
                change_summary VARCHAR(255) NOT NULL,
                changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
                FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        await connection.query(`
            CREATE TABLE audit_logs (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id INT UNSIGNED NULL, action VARCHAR(80) NOT NULL,
                entity_type VARCHAR(80), entity_id VARCHAR(80), details VARCHAR(500),
                ip_address VARCHAR(45), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        await connection.query(`
            CREATE TABLE authentication_activity (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id INT UNSIGNED NULL, email VARCHAR(190),
                action ENUM ('login_success','login_failed','logout') NOT NULL,
                ip_address VARCHAR(45), user_agent VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_auth_user_created (user_id, created_at),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);

        const passwordHash = await bcrypt.hash('testpass123', 4);
        const addUser = async (name, email, role, studentNumber = null, departmentId = null) => {
            const [result] = await connection.execute(
                'INSERT INTO users(full_name,email,password_hash,role,student_number,department_id) VALUES(?,?,?,?,?,?)',
                [name, email, passwordHash, role, studentNumber, departmentId]
            );
            return result.insertId;
        };

        const studentOne = await addUser('Student Test One', 'student1@test.local', 'student', 'TEST-0001');
        const studentTwo = await addUser('Student Test Two', 'student2@test.local', 'student', 'TEST-0002');
        await addUser('Queue Test Staff', 'staff@test.local', 'staff', null, 1);
        await addUser('Admin Test', 'admin@test.local', 'admin');
        await addUser('Registrar Test', 'registrar@test.local', 'registrar', null, 2);
        await addUser('Teacher Test', 'teacher@test.local', 'teacher');
        await addUser('Finance Test', 'finance@test.local', 'finance');

        await connection.execute(
            `INSERT INTO student_profiles(user_id,student_number,first_name,last_name,contact_email,course,year_level,enrollment_status)
             VALUES(?,?,?,?,?,?,?,?)`,
            [studentOne, 'TEST-0001', 'Student', 'One', 'student1@test.local', 'BSIT', '1st Year', 'currently_enrolled']
        );
        await connection.execute(
            `INSERT INTO student_profiles(user_id,student_number,first_name,last_name,contact_email,course,year_level,enrollment_status)
             VALUES(?,?,?,?,?,?,?,?)`,
            [studentTwo, 'TEST-0002', 'Student', 'Two', 'student2@test.local', 'BSIT', '1st Year', 'currently_enrolled']
        );

        const [cashier] = await connection.execute(
            'INSERT INTO services(department_id,name,description) VALUES(?,?,?)',
            [1, 'Cashier', 'Tuition and campus payments']
        );
        const [registrar] = await connection.execute(
            'INSERT INTO services(department_id,name,description) VALUES(?,?,?)',
            [2, 'Registrar', 'Enrollment and academic records']
        );
        await connection.execute(
            'INSERT INTO services(department_id,name,description) VALUES(?,?,?)',
            [3, 'Student Affairs', 'Student affairs services']
        );

        await connection.execute(
            'INSERT INTO queue_tickets(ticket_number,student_id,service_id,status) VALUES(?,?,?,?)',
            ['R001', studentOne, registrar.insertId, 'waiting']
        );
        await connection.execute(
            'INSERT INTO queue_tickets(ticket_number,student_id,service_id,status) VALUES(?,?,?,?)',
            ['C001', studentTwo, cashier.insertId, 'waiting']
        );
    } finally {
        await connection.end();
    }
}

if (require.main === module) {
    resetTestDatabase()
        .then(() => console.log('Test database reset complete.'))
        .catch(error => {
            console.error(error);
            process.exit(1);
        });
}

module.exports = resetTestDatabase;
