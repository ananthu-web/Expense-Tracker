'use client';

import { useState, useRef } from 'react';
import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import { Trash2, Edit2, Receipt, Coffee, ShoppingBag, Car, Zap, FileText, Smartphone, Sparkles, Activity } from 'lucide-react';
import { format } from 'date-fns';
import type { LucideIcon } from 'lucide-react';
import type { PanInfo } from 'framer-motion';
import type { Transaction } from '../types';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

const categoryIcons: Record<string, LucideIcon> = {
  Food: Coffee,
  Shopping: ShoppingBag,
  Transport: Car,
  Utilities: Zap,
  Bills: FileText,
  Subscriptions: Smartphone,
  'Personal Care': Sparkles,
  'Health & Fitness': Activity,
  Health: Activity,
  default: Receipt
};

export default function TransactionItem({ transaction, onDelete, onEdit }: TransactionItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  
  const x = useMotionValue(0);
  const background = useTransform(
    x,
    [-100, 0, 100],
    ['rgb(244, 63, 94)', 'rgb(244, 245, 249)', 'rgb(59, 130, 246)']
  );

  const dragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    if (offset.x < -75) {
       setIsDeleting(true);
       setTimeout(() => onDelete(transaction._id), 300);
    } else if (offset.x > 75) {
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
        <div className="p-4 flex items-center justify-center text-rose-500 font-bold bg-rose-50 dark:bg-rose-950/40 rounded-2xl mb-3">
          Deleting...
        </div>
      </motion.div>
    );
  }

  const Icon = categoryIcons[transaction.category] || categoryIcons.default;
  const isIncome = transaction.type === 'Income';

  return (
    <div className="relative mb-3 rounded-[20px] overflow-hidden bg-[#f4f5f9] dark:bg-gray-700 shadow-sm dark:shadow-none">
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
        className="group relative bg-white dark:bg-gray-800 p-4 rounded-[20px] border border-slate-50 dark:border-gray-700 flex items-center justify-between z-10 touch-pan-y"
      >
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl flex items-center justify-center ${isIncome ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400'}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h4 className="font-bold text-slate-800 dark:text-white text-base">{transaction.category}</h4>
            {transaction.notes && (
              <p className="text-sm font-medium text-slate-600 dark:text-gray-300 mt-0.5 line-clamp-1">{transaction.notes}</p>
            )}
            <p className="text-xs font-medium text-slate-400 dark:text-gray-500 mt-0.5">
              {format(new Date(transaction.date), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Desktop Hover Actions */}
          <div className="hidden md:flex opacity-0 group-hover:opacity-100 transition-opacity gap-1.5 mr-2">
            <button 
              onClick={() => { if (onEdit) onEdit(transaction); }}
              className="p-2 text-slate-400 hover:text-blue-500 bg-slate-50 hover:bg-blue-50 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all"
              title="Edit"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setIsDeleting(true); setTimeout(() => onDelete(transaction._id), 300); }}
              className="p-2 text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-end">
            <p className={`font-black text-lg tracking-tight ${isIncome ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-800 dark:text-white'}`}>
               {isIncome ? '+' : '-'}₹{transaction.amount.toFixed(2)}
            </p>
            <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-gray-600 mt-2"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
