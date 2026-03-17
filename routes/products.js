const express = require('express');
const products = express.Router();
const pool = require('../shared/pool');


products.get('/', async (req, res) => {
    const mainCategoryId = Number(req.query.mainCategoryId);
    const subCategoryId = Number(req.query.subCategoryId);
    const keyword = req.query.keyword;

    console.log('mainCategoryId', mainCategoryId);

    let query = 'SELECT * FROM products';
    let queryParams = [];

    if (mainCategoryId) {
        query = 'SELECT products.* FROM products JOIN categories ON products.category_id = categories.id WHERE categories.parent_category_id = ?';
        queryParams.push(mainCategoryId);

        if (keyword) {
            query += ' AND keywords LIKE ?';
            queryParams.push(`%${keyword}%`);
        }

    } else if (subCategoryId) {
        query += ' WHERE category_id = ?';
        queryParams.push(subCategoryId);
    }

    try {
        const [result] = await pool.query(query, queryParams);
        console.log('result', result);
        res.status(200).send(result);
    } catch (err) {
        console.error('Database Error:', err);
        res.status(500).send({ error: 'Internal Server Error' });
    }
});


products.get('/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const [result] = await pool.query('select * from products where id = ?', [id]);
        res.status(200).send(result);
    } catch (err) {
        res.status(500).send(err);
    }
});

module.exports = products;