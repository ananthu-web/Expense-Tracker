import {
  Banknote,
  Car,
  CircleDollarSign,
  Clapperboard,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Plane,
  Receipt,
  ShoppingBag,
  Sparkles,
  Users,
  Utensils,
  type LucideIcon,
} from 'lucide-react';

// First keyword that appears in the category name wins (same rules as the phone app)
const RULES: [string[], LucideIcon, string][] = [
  [['food', 'grocer', 'restaurant', 'dining', 'snack'], Utensils, '#f59e0b'],
  [['bill', 'electric', 'water', 'recharge', 'wifi'], Receipt, '#38bdf8'],
  [['shop', 'cloth'], ShoppingBag, '#ec4899'],
  [['entertain', 'movie', 'game'], Clapperboard, '#a78bfa'],
  [['health', 'fitness', 'medical', 'gym'], HeartPulse, '#f43f5e'],
  [['personal', 'care', 'salon'], Sparkles, '#2dd4bf'],
  [['transport', 'fuel', 'petrol', 'car', 'travel'], Car, '#fb923c'],
  [['trip', 'flight', 'holiday'], Plane, '#60a5fa'],
  [['rent', 'home', 'house'], House, '#34d399'],
  [['salary', 'income', 'bonus', 'interest'], Banknote, '#10b981'],
  [['creditor', 'debtor', 'loan', 'friend'], Users, '#818cf8'],
  [['educat', 'school', 'course'], GraduationCap, '#facc15'],
  [['gift', 'donat'], Gift, '#f472b6'],
];

export function categoryLook(name: string) {
  const n = name.toLowerCase();
  for (const [keys, icon, color] of RULES) if (keys.some((k) => n.includes(k))) return { Icon: icon, color };
  return { Icon: CircleDollarSign, color: '#a5b4fc' };
}
