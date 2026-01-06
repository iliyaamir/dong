export interface Member {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string;
  payerId: string;
  shares: Record<string, number>; // MemberID -> Number of shares (e.g., 1, 2, 0.5)
  isArchived?: boolean;
}

export interface Transaction {
  from: string; // Member Name
  to: string;   // Member Name
  amount: number;
}

export interface MemberBalance {
  id: string;
  name: string;
  paid: number;
  shareCost: number;
  balance: number; // positive = receives money, negative = owes money
}