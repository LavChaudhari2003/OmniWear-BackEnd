const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();


const productCategories = require('./routes/productCategorries');
const users = require('./routes/users');
const products = require('./routes/products');
const orders = require('./routes/orders');
const checkout = require('./routes/checkout');

const app = express();
const PORT = 5001;

app.use(cors());
app.use(bodyParser.json());

app.use('/productCategories', productCategories);
app.use('/products', products);
app.use('/users', users);
app.use('/orders', orders);
app.use('/checkout', checkout);

const server = app.listen(PORT, () => {
    console.log('Server is running on port 5001 ');
});