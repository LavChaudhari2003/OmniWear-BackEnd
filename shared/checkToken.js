const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  return process.env.JWT_SECRET || "OmniWearSecret-key";
};

const checkToken = async (req, res, next) => {
  try {
    const token = req?.headers?.authorization;

    if (!token) {
      return res.status(403).json({ error: "No token Provided" });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();

  } catch (error) {
    console.error("Token verification error:", error);
    return res.status(401).json({ error: "Invalid token" });
  }
};

module.exports = checkToken;
