const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: true, select: false }, // bcrypt hash, hidden by default
  role: { type: String, enum: ['EMPLOYEE', 'MANAGER'], default: 'EMPLOYEE' },
  leaveBalance: { type: Number, default: 20, min: 0 },
  applyVersion: { type: Number, default: 0, select: false } // locks the user while applying
}, { timestamps: true });

module.exports = model('User', userSchema);
