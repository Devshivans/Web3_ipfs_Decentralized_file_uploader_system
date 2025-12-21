const jwt = require("jsonwebtoken");

module.exports = function generateToken(email) {
  return jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "7d" });
};
