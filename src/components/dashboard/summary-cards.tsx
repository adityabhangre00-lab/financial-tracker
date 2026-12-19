import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Transaction } from "@/lib/definitions";
import { formatCurrency } from "@/lib/utils";
import { DollarSign, TrendingDown, TrendingUp, Wallet } from "lucide-react";

function calculateMetrics(transactions: Transaction[]) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const metrics = transactions.reduce(
    (acc, t) => {
      const transactionDate = new Date(t.date);
      const isCurrentMonth = transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;

      if (t.type === "income") {
        acc.totalBalance += t.amount;
        if (isCurrentMonth) {
          acc.monthlyIncome += t.amount;
        }
      } else {
        acc.totalBalance -= t.amount;
        if (isCurrentMonth) {
          acc.monthlyExpense += t.amount;
        }
      }
      return acc;
    },
    {
      totalBalance: 0,
      monthlyIncome: 0,
      monthlyExpense: 0,
    }
  );
  
  const monthlySavings = metrics.monthlyIncome - metrics.monthlyExpense;

  return { ...metrics, monthlySavings };
}

export function SummaryCards({ transactions }: { transactions: Transaction[] }) {
    const { totalBalance, monthlyIncome, monthlyExpense, monthlySavings } = calculateMetrics(transactions);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(monthlyIncome)}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(monthlyExpense)}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(monthlySavings)}</div>
        </CardContent>
      </Card>
    </div>
  );
}
