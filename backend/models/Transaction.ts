import mongoose, { Schema, Types } from 'mongoose';

export type TransactionType = 'Income' | 'Expense';

export interface ITransaction {
  user: Types.ObjectId;
  amount: number;
  type: TransactionType;
  category: string;
  date: Date;
  notes?: string;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  category: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);
