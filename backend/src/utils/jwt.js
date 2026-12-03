const jwt = require('jsonwebtoken');
const env = require('../config/env');

const signToken = (payload) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: '7d', // 7 days access token for V1 interview simplicity
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

module.exports = {
  signToken,
  verifyToken,
};
