const express = require("express");
const user = express.Router();
const pool = require("../shared/pool");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  return process.env.JWT_SECRET || "OmniWearSecret-key";
};

user.post("/signup", async (req, res) => {
  const { firstname, lastname, address, city, state, pin, email, password } =
    req.body;

  try {
    // Updated to work with mysql2/promise
    const [existingUser] = await pool.query(
      "select count(*) as count from users where email = ?",
      [email],
    );

    if (existingUser[0].count > 0) {
      console.log("BBBBBBBBBBBBBBBBBB Email");
      return res.status(200).send({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "insert into users (firstName,lastName,address,city,state,pin,email,password) values (?,?,?,?,?,?,?,?)",
      [firstname, lastname, address, city, state, pin, email, hashedPassword],
    );

    console.log("AAAAAAAAAAAAAAAAAAAAAAAA Success");
    res.status(200).send({ message: "Success" });
  } catch (error) {
    console.log("SignUp Error:", error);
    res.status(500).send({
      error: error.code || "INTERNAL_ERROR",
      message: error.message || "SOmthing went wrong",
    });
  }
});

user.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await pool.query("select * from users where email = ?", [
      email,
    ]);

    if (users.length === 0) {
      return res.status(401).send({ message: "User does not exist." });
    }
    const user = users[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).send({ message: "Invalid password." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      getJwtSecret(),
      { expiresIn: "1h" },
    );
    res
      .status(200)
      .send({
        message: "Login successful",
        token: token,
        expiresInSeconds: 3600,
        user:{
          firstname: user.firstName,
          lastname: user.lastName,
          email: user.email,
          address: user.address,
          city: user.city,
          state: user.state,
          pin: user.pin
        },
      });
  } catch (error) {
    console.log("Login Error:", error);
    res.status(500).send({
      error: error.code || "INTERNAL_ERROR",
      message: error.message || "Something went wrong",
    });
  }
});

module.exports = user;
