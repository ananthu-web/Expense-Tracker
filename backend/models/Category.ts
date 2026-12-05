import mongoose, { Schema, Types } from 'mongoose';

export interface ICategory {
  user: Types.ObjectId;
  name: string;
  type: 'Income' | 'Expense';
  budget: number;
}

const CategorySchema = new Schema<ICategory>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  budget: { type: Number, default: 0 },
});

export default mongoose.model<ICategory>('Category', CategorySchema);
