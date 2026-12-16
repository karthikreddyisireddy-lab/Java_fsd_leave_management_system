const { Schema, model } = require('mongoose');

const leaveSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true, trim: true, maxlength: 500 },
  totalDays: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  managerComment: { type: String, default: '', maxlength: 500 },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date
}, { timestamps: true });

leaveSchema.index({ employeeId: 1, createdAt: -1 });
leaveSchema.index({ status: 1, createdAt: -1 });

module.exports = model('LeaveRequest', leaveSchema);
