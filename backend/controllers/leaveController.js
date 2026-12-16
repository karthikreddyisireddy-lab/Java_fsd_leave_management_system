const mongoose = require('mongoose');
const User = require('../models/User');
const Leave = require('../models/LeaveRequest');
const { fail, wrap, parseDate, today } = require('../utils/helpers');

// Runs fn inside a transaction: all changes are saved together or not at all
const transaction = async (fn) => {
  const session = await mongoose.startSession();
  try { return await session.withTransaction(() => fn(session)); }
  finally { await session.endSession(); }
};

const comment = (req) => String(req.body?.managerComment || '').trim().slice(0, 500);

exports.apply = wrap(async (req, res) => {
  const start = parseDate(req.body.startDate);
  const end = parseDate(req.body.endDate);
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
  if (!start || !end || !reason) throw fail(400, 'Valid start date, end date and reason are required');
  if (start < today()) throw fail(400, 'Start date cannot be in the past');
  if (end < start) throw fail(400, 'End date cannot be before start date');
  const totalDays = (end - start) / 86400000 + 1;

  const leave = await transaction(async (session) => {
    // Writing to the user first makes parallel applications run one at a time
    const user = await User.findByIdAndUpdate(req.user._id, { $inc: { applyVersion: 1 } }, { new: true, session });
    if (totalDays > user.leaveBalance) throw fail(400, `Insufficient leave balance: ${totalDays} days requested, ${user.leaveBalance} available`);
    const overlap = await Leave.exists({ employeeId: user._id, status: { $ne: 'Rejected' }, startDate: { $lte: end }, endDate: { $gte: start } }).session(session);
    if (overlap) throw fail(409, 'You already have a request for these dates');
    const [created] = await Leave.create([{ employeeId: user._id, startDate: start, endDate: end, reason, totalDays }], { session });
    return created;
  });
  res.status(201).json({ leave });
});

exports.myLeaves = wrap(async (req, res) => {
  res.json({ leaves: await Leave.find({ employeeId: req.user._id }).sort({ createdAt: -1 }) });
});

exports.balance = (req, res) => res.json({ leaveBalance: req.user.leaveBalance });

exports.all = wrap(async (req, res) => {
  res.json({ leaves: await Leave.find().populate('employeeId', 'name email leaveBalance').sort({ createdAt: -1 }) });
});

exports.employees = wrap(async (req, res) => {
  res.json({ employees: await User.find({ role: 'EMPLOYEE' }).select('name email leaveBalance createdAt').sort({ name: 1 }) });
});

// Changes a request only if it is still Pending, so it can never be reviewed twice
const review = async (req, status, session) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw fail(400, 'Invalid request id');
  const leave = await Leave.findOneAndUpdate(
    { _id: req.params.id, status: 'Pending' },
    { status, managerComment: comment(req), reviewedBy: req.user._id, reviewedAt: new Date() },
    { new: true, session }
  );
  if (leave) return leave;
  const exists = await Leave.exists({ _id: req.params.id }).session(session || null);
  throw exists ? fail(409, 'This request was already reviewed') : fail(404, 'Request not found');
};

exports.approve = wrap(async (req, res) => {
  const { leave, insufficient } = await transaction(async (session) => {
    const leave = await review(req, 'Approved', session);
    // Deducts only when the balance is still enough
    const result = await User.updateOne(
      { _id: leave.employeeId, leaveBalance: { $gte: leave.totalDays } },
      { $inc: { leaveBalance: -leave.totalDays } },
      { session }
    );
    if (result.modifiedCount === 1) return { leave };
    leave.status = 'Rejected';
    leave.managerComment = 'Automatically rejected: insufficient leave balance';
    await leave.save({ session });
    return { leave, insufficient: true };
  });
  if (insufficient) return res.status(409).json({ message: 'Insufficient leave balance. The request was rejected.', leave });
  res.json({ leave });
});

exports.reject = wrap(async (req, res) => {
  res.json({ leave: await review(req, 'Rejected') });
});
