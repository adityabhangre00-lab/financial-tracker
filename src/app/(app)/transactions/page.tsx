import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { readData } from "@/lib/actions";
import { Transaction } from "@/lib/definitions";
import { columns } from "@/components/transactions/columns";
import { DataTable } from "@/components/transactions/data-table";

export const metadata = {
  title: "Transactions",
};

export const dynamic = 'force-dynamic';

export default async function TransactionsPage() {
    const session = await getSession();
    if (!session?.user) {
      redirect('/login');
    }

    const transactions = await readData<Transaction>('transactions.json');
    const userTransactions = transactions.filter(
        (t) => t.userId === session.user.id
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


    return (
        <div className="container mx-auto py-10">
            <h1 className="text-3xl font-bold mb-6">Transaction History</h1>
            <DataTable columns={columns} data={userTransactions} />
        </div>
    );
}
