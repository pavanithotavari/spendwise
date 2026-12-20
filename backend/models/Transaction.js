import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 70 },
  amount: { type: Number, required: true, min: 0.01 },
  type: { type: String, enum: ['income', 'expense'], required: true },
  date: { type: Date, required: true },
  category: { type: String, required: true, trim: true, maxlength: 40 },
  note: { type: String, trim: true, maxlength: 120, default: '' }
}, { timestamps: true });

transactionSchema.index({ owner: 1, date: -1, createdAt: -1 });

export default mongoose.model('Transaction', transactionSchema);
