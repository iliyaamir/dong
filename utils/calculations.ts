import { Member, Expense, Transaction, MemberBalance } from '../types';

export const toPersianDigits = (n: number | string): string => {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n).replace(/[0-9]/g, x => farsiDigits[parseInt(x)]);
};

export const calculateBalances = (members: Member[], expenses: Expense[]): MemberBalance[] => {
  const balances: Record<string, MemberBalance> = {};

  // Initialize
  members.forEach(m => {
    balances[m.id] = {
      id: m.id,
      name: m.name,
      paid: 0,
      shareCost: 0,
      balance: 0
    };
  });

  expenses.forEach(expense => {
    // Add to payer
    if (balances[expense.payerId]) {
      balances[expense.payerId].paid += expense.amount;
    }

    // Calculate total shares for this expense
    let totalShares = 0;
    Object.keys(expense.shares).forEach(memberId => {
      if (members.find(m => m.id === memberId)) {
        totalShares += expense.shares[memberId] || 0;
      }
    });

    if (totalShares > 0) {
      const costPerShare = expense.amount / totalShares;
      
      // Add cost to each member based on their shares
      Object.entries(expense.shares).forEach(([memberId, shareCount]) => {
        if (balances[memberId]) {
          balances[memberId].shareCost += shareCount * costPerShare;
        }
      });
    }
  });

  // Calculate final balance
  return Object.values(balances).map(b => ({
    ...b,
    balance: b.paid - b.shareCost
  }));
};

export const calculateSettlements = (balances: MemberBalance[]): Transaction[] => {
  const debtors = balances.filter(b => b.balance < -0.01).sort((a, b) => a.balance - b.balance); // Ascending (most negative first)
  const creditors = balances.filter(b => b.balance > 0.01).sort((a, b) => b.balance - a.balance); // Descending (most positive first)

  const transactions: Transaction[] = [];

  let i = 0; // debtor index
  let j = 0; // creditor index

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(Math.abs(debtor.balance), creditor.balance);

    // Round to avoid floating point ugliness
    const roundedAmount = Math.round(amount);

    if (roundedAmount > 0) {
      transactions.push({
        from: debtor.name,
        to: creditor.name,
        amount: roundedAmount
      });
    }

    debtor.balance += amount;
    creditor.balance -= amount;

    if (Math.abs(debtor.balance) < 0.01) i++;
    if (creditor.balance < 0.01) j++;
  }

  return transactions;
};

export const formatCurrency = (amount: number): string => {
  const formatted = new Intl.NumberFormat('en-US').format(Math.round(amount));
  return toPersianDigits(formatted) + ' تومان';
};