import { useState, useRef } from 'react';
import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import { Trash2, Edit2, Receipt, Coffee, ShoppingBag, Car, Zap, FileText, Smartphone } from 'lucide-react';
import { format } from 'date-fns';

const categoryIcons = {
  Food: Coffee,
  Shopping: ShoppingBag,
  Transport: Car,
  Utilities: Zap,
  Bills: FileText,
  Subscriptions: Smartphone,
  default: Receipt
};

export default function TransactionItem({ transaction, onDelete, onEdit }) {
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Custom Swipe Logic
  const x = useMotionValue(0);
  const background = useTransform(
    x,
    [-100, 0, 100],
    ['rgb(244, 63, 94)', 'rgb(244, 245, 249)', 'rgb(59, 130, 246)']
  );

  const dragEnd = (e, { offset, velocity }) => {
    if (offset.x < -75) {
       // Delete
       setIsDeleting(true);
       setTimeout(() => onDelete(transaction._id), 300);
    } else if (offset.x > 75) {
       // Edit
       if (onEdit) onEdit(transaction);
    }
  };

  if (isDeleting) {
    return (
      <motion.div 
        initial={{ height: 'auto', opacity: 1 }}
        animate={{ height: 0, opacity: 0, margin: 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="p-4 flex items-center justify-center text-rose-500 font-bold bg-rose-50 rounded-2xl mb-3">
          Deleting...
        </div>
      </motion.div>
    );
  }

  const Icon = categoryIcons[transaction.category] || categoryIcons.default;
  const isIncome = transaction.type === 'Income';

  return (
    <div className="relative mb-3 rounded-[20px] overflow-hidden bg-[#f4f5f9]">
      {/* Background Actions */}
      <motion.div 
        className="absolute inset-0 flex items-center justify-between px-6"
        style={{ background }}
      >
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Edit2 className="w-5 h-5" /> Edit
        </div>
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          Delete <Trash2 className="w-5 h-5" />
        </div>
      </motion.div>

      {/* Draggable Foreground */}
      <motion.div 
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={dragEnd}
        style={{ x }}
        className="relative bg-white p-4 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-slate-100 flex items-center justify-between z-10 touch-pan-y"
      >
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl flex items-center justify-center ${isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h4 className="font-bold text-slate-800 text-base">{transaction.category}</h4>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              {format(new Date(transaction.date), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <p className={`font-black text-lg tracking-tight ${isIncome ? 'text-emerald-500' : 'text-slate-800'}`}>
             {isIncome ? '+' : '-'}₹{transaction.amount.toFixed(2)}
          </p>
          <div className="w-1 h-1 rounded-full bg-slate-200 mt-2"></div>
        </div>
      </motion.div>
    </div>
  );
}
