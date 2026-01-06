import React, { useState } from 'react';
import { Member, Expense } from './types';
import { calculateBalances, calculateSettlements, formatCurrency, toPersianDigits } from './utils/calculations';
import AddExpenseForm from './components/AddExpenseForm';
import MemberCard from './components/MemberCard';
import SettlementView from './components/SettlementView';
import { Plus, Trash2, Receipt, Users, History, Archive, RotateCcw, Box } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: 'امیر بصیری' },
    { id: '2', name: 'محمد امین' }
  ]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [viewMode, setViewMode] = useState<'active' | 'archived'>('active');

  // --- Handlers ---
  const addMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const newMember: Member = {
      id: Date.now().toString(),
      name: newMemberName.trim()
    };
    setMembers([...members, newMember]);
    setNewMemberName('');
  };

  const removeMember = (id: string) => {
      const involved = expenses.some(e => e.payerId === id || e.shares[id] > 0);
      if (involved) {
          alert('این کاربر تراکنش دارد و قابل حذف نیست.');
          return;
      }
      setMembers(members.filter(m => m.id !== id));
  };

  const addExpense = (expenseData: any) => {
    const newExpense: Expense = {
      id: Date.now().toString(),
      ...expenseData,
      isArchived: false
    };
    setExpenses([newExpense, ...expenses]);
  };

  const deleteExpense = (id: string) => {
      if(confirm('آیا از حذف این هزینه مطمئن هستید؟')) {
        setExpenses(expenses.filter(e => e.id !== id));
      }
  }

  const toggleArchiveExpense = (id: string) => {
      setExpenses(expenses.map(e => {
          if (e.id === id) {
              return { ...e, isArchived: !e.isArchived };
          }
          return e;
      }));
  };

  const archiveAllActive = () => {
      if (confirm('آیا مطمئن هستید که می‌خواهید تمام هزینه‌های جاری را بایگانی کنید؟ (شروع دوره جدید)')) {
          setExpenses(expenses.map(e => ({ ...e, isArchived: true })));
      }
  };

  // --- Derived State ---
  const activeExpenses = expenses.filter(e => !e.isArchived);
  const archivedExpenses = expenses.filter(e => e.isArchived);
  
  // Calculate balances only based on active expenses
  const memberBalances = calculateBalances(members, activeExpenses);
  const settlements = calculateSettlements(memberBalances);
  const totalActiveExpenses = activeExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen pb-12 bg-[#f8fafc] text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                    <Receipt size={28} strokeWidth={2} />
                </div>
                <div>
                    <h1 className="text-2xl font-black text-gray-800 tracking-tight">دونگ‌یاب</h1>
                    <p className="text-xs font-medium text-gray-500">مدیریت هوشمند هزینه‌های گروهی</p>
                </div>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button 
                   onClick={() => setViewMode(viewMode === 'active' ? 'archived' : 'active')}
                   className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition ${
                       viewMode === 'archived' 
                       ? 'bg-gray-800 text-white shadow-lg' 
                       : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                   }`}
                >
                    {viewMode === 'active' ? (
                        <>
                            <History size={18} />
                            <span>بایگانی ({toPersianDigits(archivedExpenses.length)})</span>
                        </>
                    ) : (
                        <>
                            <RotateCcw size={18} />
                            <span>بازگشت به جاری</span>
                        </>
                    )}
                </button>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (Balances) */}
        <div className="lg:col-span-4 space-y-8 lg:order-1 order-2">
            
            {/* Total Summary Card */}
            <div className="bg-gradient-to-br from-primary-600 to-teal-800 rounded-3xl p-8 text-white shadow-2xl shadow-primary-900/20 relative overflow-hidden group">
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-white opacity-10 rounded-full blur-3xl group-hover:scale-110 transition duration-700"></div>
                <div className="absolute -left-12 -bottom-12 w-32 h-32 bg-primary-400 opacity-20 rounded-full blur-2xl"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between opacity-90 mb-6">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                                <Receipt className="w-5 h-5" />
                            </div>
                            <span className="font-bold">هزینه‌های جاری</span>
                        </div>
                        {activeExpenses.length > 0 && (
                            <button 
                                onClick={archiveAllActive}
                                className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg backdrop-blur-sm transition flex items-center gap-1"
                                title="بایگانی و شروع دوره جدید"
                            >
                                <Archive size={14} />
                                <span>بایگانی همه</span>
                            </button>
                        )}
                    </div>
                    
                    <div className="flex flex-col items-start gap-1 mb-8">
                        <span className="text-5xl font-black tracking-tight drop-shadow-sm">
                            {toPersianDigits(new Intl.NumberFormat('en-US').format(totalActiveExpenses))}
                        </span>
                        <span className="text-lg font-medium opacity-80 mr-1">تومان</span>
                    </div>

                    <div className="flex justify-between items-center border-t border-white/10 pt-4 text-sm font-medium opacity-80">
                       <span>{toPersianDigits(activeExpenses.length)} تراکنش فعال</span>
                       <span className="bg-white/10 px-2 py-1 rounded text-xs">{toPersianDigits(new Date().toLocaleDateString('fa-IR'))}</span>
                    </div>
                </div>
            </div>

            {/* Member Balances */}
            <div className="space-y-4">
                 <div className="flex items-center justify-between px-2">
                     <h3 className="font-extrabold text-gray-800 flex items-center gap-2 text-lg">
                        <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                        وضعیت حساب‌ها
                     </h3>
                 </div>
                 <div className="grid gap-4">
                    {memberBalances.map(mb => (
                        <MemberCard key={mb.id} data={mb} />
                    ))}
                    {memberBalances.length === 0 && (
                        <div className="text-center text-gray-400 py-8 text-sm bg-white rounded-3xl border-2 border-dashed border-gray-200">
                            هنوز عضوی اضافه نشده است
                        </div>
                    )}
                 </div>
            </div>

            {/* Settlement Guide */}
            {activeExpenses.length > 0 && <SettlementView transactions={settlements} />}
        </div>

        {/* Right Column (Content) */}
        <div className="lg:col-span-8 space-y-8 lg:order-2 order-1">
            
            {viewMode === 'active' ? (
                <>
                    {/* Member Management */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-primary-50 rounded-xl text-primary-600">
                                <Users size={20} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800">اعضای گروه</h2>
                        </div>
                        
                        <div className="space-y-6">
                            <form onSubmit={addMember} className="flex gap-3">
                                <input 
                                    type="text" 
                                    className="flex-1 px-5 py-3 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition outline-none"
                                    placeholder="نام عضو جدید..."
                                    value={newMemberName}
                                    onChange={(e) => setNewMemberName(e.target.value)}
                                />
                                <button 
                                    type="submit" 
                                    className="bg-gray-900 hover:bg-black text-white px-6 rounded-2xl font-bold transition flex items-center gap-2 shadow-lg shadow-gray-200"
                                >
                                    <Plus size={20} />
                                    <span className="hidden sm:inline">افزودن</span>
                                </button>
                            </form>

                            <div className="flex flex-wrap gap-3">
                                {members.map(m => (
                                    <div key={m.id} className="group flex items-center gap-2 bg-white border border-gray-200 pl-2 pr-4 py-2 rounded-xl text-sm font-bold text-gray-700 shadow-sm hover:border-primary-200 transition">
                                        <span>{m.name}</span>
                                        <button 
                                            onClick={() => removeMember(m.id)}
                                            className="w-6 h-6 flex items-center justify-center rounded-lg text-gray-300 hover:bg-rose-50 hover:text-rose-500 transition"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Add Expense Form */}
                    <AddExpenseForm members={members} onAdd={addExpense} />
                </>
            ) : null}

            {/* Expense List (Active or Archived) */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 min-h-[400px]">
                <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-5">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${viewMode === 'active' ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-600'}`}>
                            {viewMode === 'active' ? <Receipt size={24} /> : <Box size={24} />}
                        </div>
                        <h2 className="text-2xl font-black text-gray-800">
                            {viewMode === 'active' ? 'لیست هزینه‌های جاری' : 'بایگانی هزینه‌ها'}
                        </h2>
                    </div>
                    {viewMode === 'active' && activeExpenses.length > 0 && (
                        <div className="text-sm text-gray-500 font-medium bg-gray-50 px-3 py-1 rounded-lg">
                            {toPersianDigits(activeExpenses.length as number)} مورد
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    {(viewMode === 'active' ? activeExpenses : archivedExpenses).length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-300">
                            {viewMode === 'active' ? (
                                <>
                                    <Receipt className="w-20 h-20 mb-4 opacity-20" />
                                    <p className="font-bold text-lg text-gray-400">هنوز هزینه‌ای ثبت نشده است</p>
                                    <p className="text-sm mt-2">اولین هزینه را از فرم بالا اضافه کنید</p>
                                </>
                            ) : (
                                <>
                                    <Box className="w-20 h-20 mb-4 opacity-20" />
                                    <p className="font-bold text-lg text-gray-400">بایگانی خالی است</p>
                                </>
                            )}
                        </div>
                    ) : (
                        (viewMode === 'active' ? activeExpenses : archivedExpenses).map(expense => {
                            const payerName = members.find(m => m.id === expense.payerId)?.name || 'عضو حذف شده';
                            return (
                                <div key={expense.id} className={`group border rounded-2xl p-5 transition-all duration-300 ${
                                    viewMode === 'active' 
                                    ? 'border-gray-100 bg-white hover:border-primary-200 hover:shadow-lg hover:shadow-primary-900/5' 
                                    : 'border-gray-100 bg-gray-50 opacity-80 hover:opacity-100'
                                }`}>
                                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="font-bold text-gray-800 text-lg">{expense.title}</h3>
                                                <span className={`text-sm font-bold px-2.5 py-0.5 rounded-lg border ${
                                                    viewMode === 'active' 
                                                    ? 'bg-primary-50 text-primary-700 border-primary-100' 
                                                    : 'bg-gray-200 text-gray-600 border-gray-300'
                                                }`}>
                                                    {formatCurrency(expense.amount)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-gray-500">
                                                <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                                    <Users size={12} className="opacity-50" />
                                                    <span>پرداخت: <span className="text-gray-900 font-bold">{payerName}</span></span>
                                                </div>
                                                <span className="text-gray-300 hidden sm:inline">|</span>
                                                <span>{toPersianDigits(expense.date)}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                                            <button 
                                                onClick={() => toggleArchiveExpense(expense.id)}
                                                className="flex-1 sm:flex-none py-2 sm:py-2 px-3 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition flex items-center justify-center gap-2 text-xs font-bold"
                                                title={viewMode === 'active' ? "بایگانی" : "بازگردانی"}
                                            >
                                                {viewMode === 'active' ? <Archive size={18} /> : <RotateCcw size={18} />}
                                                <span className="sm:hidden">{viewMode === 'active' ? "بایگانی" : "بازگردانی"}</span>
                                            </button>
                                            
                                            <button 
                                                onClick={() => deleteExpense(expense.id)}
                                                className="flex-1 sm:flex-none py-2 sm:py-2 px-3 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition flex items-center justify-center gap-2 text-xs font-bold"
                                                title="حذف دائمی"
                                            >
                                                <Trash2 size={18} />
                                                <span className="sm:hidden">حذف</span>
                                            </button>
                                        </div>
                                    </div>
                                    
                                    {/* Shares Summary */}
                                    <div className="mt-4 pt-4 border-t border-gray-100/50 flex flex-wrap gap-2">
                                        <span className="text-xs font-bold text-gray-400 ml-1 mt-1.5">سهم‌ها:</span>
                                        {Object.entries(expense.shares).map(([mId, share]) => {
                                            const mName = members.find(m => m.id === mId)?.name;
                                            if (!mName || share === 0) return null;
                                            return (
                                                <span key={mId} className="text-xs font-medium bg-white border border-gray-100 text-gray-600 px-2.5 py-1 rounded-lg shadow-sm">
                                                    {mName}: <span className="text-primary-600 font-bold mx-0.5">{toPersianDigits(share)}</span>
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

        </div>

      </main>
    </div>
  );
};

export default App;