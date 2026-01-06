import React, { useState } from 'react';
import { Member } from '../types';
import { Plus, Users, Calendar, FileText, Coins } from 'lucide-react';
import { toPersianDigits } from '../utils/calculations';

interface AddExpenseFormProps {
  members: Member[];
  onAdd: (expense: any) => void;
}

const AddExpenseForm: React.FC<AddExpenseFormProps> = ({ members, onAdd }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState('');
  const [shares, setShares] = useState<Record<string, number>>({});
  const [date, setDate] = useState(new Date().toLocaleDateString('fa-IR'));

  // Initialize shares when members change or component mounts
  React.useEffect(() => {
    const initialShares: Record<string, number> = {};
    members.forEach(m => {
        // Preserve existing entry if re-rendering, otherwise default to 1
        initialShares[m.id] = shares[m.id] !== undefined ? shares[m.id] : 1; 
    });
    setShares(initialShares);
    
    // Set default payer if not set
    if (!payerId && members.length > 0) {
        setPayerId(members[0].id);
    }
  }, [members.length]); 

  const handleShareChange = (memberId: string, val: string) => {
    // Only allow English digits for internal logic, but UI might input persian.
    // Ideally we assume standard inputs or convert. 
    // For simplicity, standard number input.
    const num = parseFloat(val);
    setShares(prev => ({
      ...prev,
      [memberId]: isNaN(num) ? 0 : num
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !payerId) return;

    onAdd({
      title,
      amount: parseFloat(amount),
      date,
      payerId,
      shares
    });

    // Reset basics
    setTitle('');
    setAmount('');
  };

  const totalShares = (Object.values(shares) as number[]).reduce((a, b) => a + b, 0);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-8 border-b border-gray-100 pb-5">
        <div className="w-1.5 h-8 bg-primary-500 rounded-full shadow-sm shadow-primary-500/50"></div>
        <h2 className="text-2xl font-black text-gray-800">ثبت هزینه جدید</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <FileText size={16} className="text-primary-500" />
                شرح هزینه
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: خرید قهوه"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition outline-none"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Coins size={16} className="text-primary-500" />
                مبلغ (تومان)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition outline-none font-sans"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Users size={16} className="text-primary-500" />
                    پرداخت کننده
                </label>
                <div className="relative">
                    <select
                    value={payerId}
                    onChange={(e) => setPayerId(e.target.value)}
                    className="w-full px-5 py-3.5 pl-10 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition outline-none appearance-none cursor-pointer"
                    required
                    >
                    <option value="" disabled>انتخاب عضو</option>
                    {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                    </select>
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Users size={18} />
                    </div>
                </div>
            </div>
             <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Calendar size={16} className="text-primary-500" />
                    تاریخ
                </label>
                <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition outline-none text-left ltr font-mono"
                dir="ltr"
                />
            </div>
        </div>

        <div className="bg-gray-50/80 rounded-3xl p-6 border border-gray-200/60">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
             <label className="block text-sm font-bold text-gray-700">تسهیم هزینه (تعداد سهم)</label>
             <span className="text-xs font-medium text-gray-500 bg-white px-3 py-1.5 rounded-lg border shadow-sm">
                 مجموع سهم‌ها: <span className="font-bold text-gray-800">{toPersianDigits(totalShares)}</span>
             </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {members.map(member => (
              <div key={member.id} className="flex items-center bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-sm font-medium text-gray-700 flex-1 truncate ml-2">{member.name}:</span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={shares[member.id] || 0}
                  onChange={(e) => handleShareChange(member.id, e.target.value)}
                  className="w-16 h-8 text-center rounded-lg bg-gray-50 border border-gray-200 focus:border-primary-500 outline-none text-sm font-bold text-primary-700 transition"
                />
              </div>
            ))}
          </div>
          {amount && totalShares > 0 && (
             <div className="mt-4 text-xs font-medium text-primary-600 text-center bg-primary-50 py-2 rounded-xl border border-primary-100">
                 هر سهم تقریبی: {toPersianDigits(Math.round(parseFloat(amount) / totalShares).toLocaleString())} تومان
             </div>
          )}
        </div>

        <button
          type="submit"
          disabled={members.length === 0}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg py-4 rounded-2xl shadow-xl shadow-primary-600/30 transition active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={24} />
          ثبت هزینه
        </button>
      </form>
    </div>
  );
};

export default AddExpenseForm;