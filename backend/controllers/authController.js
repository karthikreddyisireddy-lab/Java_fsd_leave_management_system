const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { fail, wrap } = require('../utils/helpers');

const publicUser = ({ _id, name, email, role, leaveBalance, createdAt }) => ({ _id, name, email, role, leaveBalance, createdAt });
const respond = (res, status, user) => res.status(status).json({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }),
  user: publicUser(user)
});
const allStrings = (...values) => values.every((v) => typeof v === 'string' && v.trim());

exports.register = wrap(async (req, res) => {
  const { name, email, password } = req.body; // role is ignored on purpose
  if (!allStrings(name, email, password)) throw fail(400, 'Name, email and password are required');
  if (password.length < 6 || password.length > 72) throw fail(400, 'Password must be 6 to 72 characters');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  respond(res, 201, user);
});

exports.login = wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!allStrings(email, password)) throw fail(400, 'Email and password are required');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw fail(401, 'Invalid email or password');
  respond(res, 200, user);
});

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
