const express = require('express');
const checkout = express.Router();
const pool = require('../shared/pool');
const checkToken = require('../shared/checkToken');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); // Replace with your actual Stripe secret key
const bodyParser = require('body-parser');

checkout.use(bodyParser.json());


checkout.post('/create-checkout-session', checkToken, async (req, res) => {
    const {cartItems} = req.body;

    try {
            const lineItems = cartItems.map((item)=>({
                price_data:{
                    currency:'usd',
                    product_data:{
                        name:item.name,
                    },
                    unit_amount: item.price * 100,
                },
                quantity: item.quantity,
            }));

            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: lineItems,
                mode: 'payment',
                success_url: 'http://localhost:4200/home/cart?status=success',
                cancel_url: 'http://localhost:4200/home/cart?status=cancel',
            });

            res.status(200).json({id: session.id, url: session.url});

        } catch (error) {
            console.error('Error creating checkout session:', error);
            return res.status(500).json({error: error.message || 'An error occurred while creating the checkout session'});
        }
});

module.exports = checkout;


