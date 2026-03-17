const express = require("express");
const pool = require("../shared/pool");
const checkToken = require("../shared/checkToken");

const orders = express.Router();

orders.post("/add", checkToken, async (req, res) => {
  const {
    userName,
    userEmail,
    address,
    city,
    state,
    pin,
    total,
    orderDetails,
  } = req.body;

  try {
    // Get UserId,
    const [users] = await pool.query("select id from users where email = ?", [
      userEmail,
    ]);

    if (users.length === 0) {
      return res.status(400).json({ error: "User not found" });
    }

    const userId = users[0].id;

    // insert order
    const [orderResult] = await pool.query(
      "insert into orders (userId,userName,address,city,state,pin,total) values (?,?,?,?,?,?,?)",
      [userId, userName, address, city, state, pin, total],
    );

    const orderId = orderResult.insertId;

    // insert order details

    const insertPromises = orderDetails.map((item) => {
      return pool.query(
        "insert into orderdetails (orderId,productId,qty,price,amount) values (?,?,?,?,?)",
        [orderId, item.productId, item.qty, item.price, item.amount],
      );
    });

    await Promise.all(insertPromises);

    res.status(200).json({ message: "Order placed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.code || "Internal server error",
      message: err.message || "An error occurred while placing the order",
    });
  }
});

const getOrdersHandler = async (req, res) => {
  const userEmail = req.query.userEmail || req.user?.email;

  if (!userEmail) {
    return res.status(400).json({ error: "userEmail is required" });
  }

  try {
    // Get userId from email
    const [users] = await pool.query("select id from users where email = ?", [
      userEmail,
    ]);

    if (users.length === 0) {
      return res.status(400).json({ error: "User not found" });
    }

    const userId = users[0].id;

    // Get orders for the user
    const [ordersData] = await pool.query(
      "select orderId,DATE_FORMAT(orderDate,'%m/%d/%y') as orderDate, userName,address,city,state,pin,total from orders where userId = ?",
      [userId],
    );
    const allOrders = ordersData.map((order) => ({
       orderId: order.orderId,
       orderDate: order.orderDate,
       userName: order.userName,
       address: order.address,
       city: order.city,
       state: order.state,
       pin: order.pin,
       total: order.total
    }));

    // Return a plain array for direct frontend iteration
    res.status(200).json(allOrders);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.code || "Internal server error",
      message: err.message || "An error occurred while fetching orders",
    });
  }
};

orders.get("/allorders", checkToken, getOrdersHandler);
orders.get("/allOrders", checkToken, getOrdersHandler);


orders.get("/orderproducts", checkToken, async (req, res) => {
  const orderId = Number.parseInt(req.query.orderId, 10);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ error: "Valid orderId is required" });
  }

  try {
    // Get products for the order

    const [OrderProducts] = await pool.query(
      "select od.productId,p.product_name,od.qty,od.price,p.product_img,od.amount from orderDetails od join products p on od.productId = p.id where od.orderId = ?",[orderId],
    );

    const orderProducts = OrderProducts.map((item) => ({
      productId: item.productId,
      productName: item.product_name,
      qty: item.qty,
      price: item.price,
      productImage: item.product_img,
      amount: item.amount
    }));

    // Return a plain array for direct frontend iteration
    res.status(200).json(orderProducts);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.code || "Internal server error",
      message: err.message || "An error occurred while fetching orders",
    });
  }

});

module.exports = orders;
