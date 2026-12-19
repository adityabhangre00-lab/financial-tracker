
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { readData } from "@/lib/actions";
import { Transaction } from "@/lib/definitions";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { Charts } from "@/components/dashboard/charts";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";

export const metadata = {
  title: "Dashboard",
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) {
    redirect('/login');
  }

  const transactions = await readData<Transaction>('transactions.json');
  const userTransactions = transactions.filter(
    (t) => t.userId === session.user.id
  );

  return (
    <div className="flex flex-col gap-6">
      <SummaryCards transactions={userTransactions} />
      <Charts transactions={userTransactions} />
      <RecentTransactions transactions={userTransactions} />
    </div>
  );
}
