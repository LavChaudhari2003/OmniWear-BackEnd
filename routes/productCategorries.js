const express = require('express');
const productCategories = express.Router();
const pool = require('../shared/pool');




productCategories.get('/', async (req, res) => {
    try {
        const [results] = await pool.query('select * from categories');
        res.status(200).send(results);
    } catch (err) {
        console.error('Categories query error:', err);
        res.status(500).send({ error: 'Error connecting to the database' });
    }
});


module.exports = productCategories;