const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'omniwear',
    port: 3306,
    multipleStatements: true,
});

module.exports = pool;