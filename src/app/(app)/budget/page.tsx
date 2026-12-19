import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { readData } from "@/lib/actions";
import { Budget, Transaction } from "@/lib/definitions";
import { BudgetManager } from "@/components/budget/budget-manager";

export const metadata = {
    title: "Budget",
};

export const dynamic = 'force-dynamic';

export default async function BudgetPage() {
    const session = await getSession();
    if (!session?.user) {
        redirect('/login');
    }

    const transactions = await readData<Transaction>('transactions.json');
    const budgets = await readData<Budget>('budgets.json');

    const userTransactions = transactions.filter(t => t.userId === session.user.id);
    const userBudgets = budgets.filter(b => b.userId === session.user.id);

    return (
        <div className="container mx-auto py-10">
            <h1 className="text-3xl font-bold mb-6">Budget Management</h1>
            <BudgetManager initialBudgets={userBudgets} transactions={userTransactions} userId={session.user.id} />
        </div>
    );
}
