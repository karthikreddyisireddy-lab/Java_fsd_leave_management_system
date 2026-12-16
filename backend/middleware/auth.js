const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { fail, wrap } = require('../utils/helpers');

// Checks the JWT and loads the user from the database
const protect = wrap(async (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw fail(401, 'Please log in');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw fail(401, 'Session expired, please log in again'); }
  req.user = await User.findById(payload.id);
  if (!req.user) throw fail(401, 'User no longer exists');
  next();
});

// Allows only the given role
const authorize = (role) => (req, res, next) =>
  next(req.user.role === role ? undefined : fail(403, 'You are not allowed to do this'));

module.exports = { protect, authorize };
