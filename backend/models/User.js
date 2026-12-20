import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 40 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  phone: { type: String, trim: true, maxlength: 20, default: '' },
  city: { type: String, trim: true, maxlength: 40, default: '' },
  occupation: { type: String, trim: true, maxlength: 40, default: '' },
  currency: { type: String, enum: ['INR', 'USD', 'EUR', 'GBP'], default: 'INR' },
  goal: { type: String, maxlength: 120, default: '' },
  about: { type: String, trim: true, maxlength: 160, default: '' },
  monthlyBudget: { type: Number, min: 1, default: 15000 }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
