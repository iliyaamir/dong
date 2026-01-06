import React, { useState } from 'react';
import { Transaction } from '../types';
import { formatCurrency, toPersianDigits } from '../utils/calculations';
import { CheckCircle2, Wallet, ArrowLeft } from 'lucide-react';

interface SettlementViewProps {
  transactions: Transaction[];
}

const SettlementView: React.FC<SettlementViewProps> = ({ transactions }) => {
  const [showModal, setShowModal] = useState(false);

  if (transactions.length === 0) {
    return (
      <div className="bg-green-50/50 border border-green-100 rounded-3xl p-8 text-center text-green-700 backdrop-blur-sm">
        <CheckCircle2 className="mx-auto mb-3 w-12 h-12 opacity-50" />
        <p className="font-bold text-lg">همه حساب‌ها تسویه شده است!</p>
        <p className="text-sm opacity-75 mt-1">هیچ بدهی باقی نمانده است.</p>
      </div>
    );
  }

  return (
    <div className="bg-primary-50/50 border border-primary-100 rounded-3xl p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6 text-primary-900">
        <div className="bg-primary-100 p-2 rounded-xl">
            <Wallet className="w-5 h-5 text-primary-600" />
        </div>
        <h3 className="font-bold text-lg">راهنمای تسویه حساب</h3>
      </div>
      
      <div className="space-y-3">
        {transactions.map((t, idx) => (
          <div key={idx} className="bg-white/80 p-4 rounded-2xl border border-primary-100 shadow-sm flex items-center justify-between transition hover:scale-[1.02]">
            <div className="flex flex-col">
              <span className="font-bold text-rose-500 text-lg">{t.from}</span>
              <span className="text-xs text-gray-400 font-medium">بدهکار</span>
            </div>
            
            <div className="flex flex-col items-center px-4 relative">
               <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-200 -z-10"></div>
               <span className="text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full mb-1 border border-gray-200 shadow-sm">
                 {formatCurrency(t.amount)}
               </span>
               <ArrowLeft className="text-gray-300 w-4 h-4" />
            </div>

            <div className="flex flex-col text-left">
              <span className="font-bold text-primary-600 text-lg">{t.to}</span>
              <span className="text-xs text-gray-400 font-medium">بستانکار</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-primary-100/50">
        <button 
            onClick={() => setShowModal(true)}
            className="w-full py-2 text-center text-primary-700 text-sm font-bold hover:bg-primary-100 rounded-xl transition"
        >
            مشاهده گزارش کامل چاپی
        </button>
      </div>

      {/* Simple Modal for Print/Full View */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 relative shadow-2xl animate-in fade-in zoom-in duration-200">
                <button 
                    onClick={() => setShowModal(false)}
                    className="absolute top-6 left-6 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center transition"
                >
                    ✕
                </button>
                <h2 className="text-2xl font-black mb-8 text-center text-gray-800">گزارش نهایی تسویه</h2>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pl-2">
                    {transactions.map((t, i) => (
                        <div key={i} className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <span className="text-gray-600 leading-7 text-justify">
                                <span className="font-bold text-gray-900 text-lg mx-1">{t.from}</span> 
                                باید مبلغ 
                                <span className="font-bold text-primary-600 mx-1 bg-primary-50 px-2 py-0.5 rounded border border-primary-100">{formatCurrency(t.amount)}</span> 
                                به 
                                <span className="font-bold text-gray-900 text-lg mx-1">{t.to}</span> 
                                پرداخت کند.
                            </span>
                        </div>
                    ))}
                </div>
                <button 
                    onClick={() => window.print()}
                    className="mt-8 w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 shadow-lg shadow-primary-600/30 transition active:scale-[0.98]"
                >
                    چاپ گزارش
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default SettlementView;