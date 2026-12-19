import type { LucideIcon } from "lucide-react";

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string; // Should be hashed in a real app
};

export type Transaction = {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string; // ISO 8601 format
  description: string;
};

export type Category = {
  name: string;
  icon: string;
};

export type Budget = {
  id: string;
  userId: string;
  month: string; // "YYYY-MM" format
  amount: number;
};
