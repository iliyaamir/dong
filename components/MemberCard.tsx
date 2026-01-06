import React from 'react';
import { MemberBalance } from '../types';
import { formatCurrency, toPersianDigits } from '../utils/calculations';
import { User, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface MemberCardProps {
  data: MemberBalance;
  onRemove?: () => void;
}

const MemberCard: React.FC<MemberCardProps> = ({ data, onRemove }) => {
  const isPositive = data.balance >= 0;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center justify-between transition hover:shadow-md hover:border-primary-200">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md ${isPositive ? 'bg-gradient-to-br from-primary-400 to-primary-600 shadow-primary-500/30' : 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-500/30'}`}>
          {data.name.charAt(0)}
        </div>
        <div>
          <h4 className="font-bold text-gray-800 text-lg mb-1">{data.name}</h4>
          <div className="text-xs text-gray-500 flex items-center gap-2 font-medium">
            <span className="flex items-center gap-1">
              <span className="opacity-70">پرداختی:</span>
              <span className="text-gray-700">{formatCurrency(data.paid)}</span>
            </span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1">
               <span className="opacity-70">سهم:</span>
               <span className="text-gray-700">{formatCurrency(data.shareCost)}</span>
            </span>
          </div>
        </div>
      </div>
      
      <div className="text-left">
        <div className={`text-xl font-black flex items-center justify-end gap-1 ${isPositive ? 'text-primary-600' : 'text-rose-500'}`}>
          {isPositive ? <ArrowUpRight size={20} strokeWidth={2.5} /> : <ArrowDownLeft size={20} strokeWidth={2.5} />}
          {formatCurrency(Math.abs(data.balance))}
        </div>
        <div className={`text-xs font-bold text-right mt-1 ${isPositive ? 'text-primary-400' : 'text-rose-400'}`}>
          {isPositive ? 'بستانکار' : 'بدهکار'}
        </div>
      </div>
    </div>
  );
};

export default MemberCard;