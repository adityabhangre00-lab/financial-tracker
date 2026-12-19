"use client"

import { useState, useMemo } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { setBudget } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Budget, Transaction } from "@/lib/definitions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format, getMonth, getYear } from "date-fns";
import { formatCurrency, cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

const budgetSchema = z.object({
    amount: z.coerce.number().positive("Budget must be a positive number."),
});

type BudgetFormValues = z.infer<typeof budgetSchema>;

interface BudgetManagerProps {
    initialBudgets: Budget[];
    transactions: Transaction[];
    userId: string;
}

export function BudgetManager({ initialBudgets, transactions, userId }: BudgetManagerProps) {
    const [budgets, setBudgets] = useState(initialBudgets);
    const [selectedMonth, setSelectedMonth] = useState(new Date());
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    
    const currentMonthKey = format(selectedMonth, "yyyy-MM");

    const currentBudget = useMemo(() => {
        return budgets.find(b => b.month === currentMonthKey)?.amount || 0;
    }, [budgets, currentMonthKey]);

    const form = useForm<BudgetFormValues>({
        resolver: zodResolver(budgetSchema),
        defaultValues: {
            amount: currentBudget,
        },
    });

    const monthlyExpenses = useMemo(() => {
        return transactions.reduce((total, t) => {
            const transactionDate = new Date(t.date);
            if (t.type === 'expense' && getMonth(transactionDate) === getMonth(selectedMonth) && getYear(transactionDate) === getYear(selectedMonth)) {
                return total + t.amount;
            }
            return total;
        }, 0);
    }, [transactions, selectedMonth]);
    
    const budgetProgress = currentBudget > 0 ? (monthlyExpenses / currentBudget) * 100 : 0;
    const budgetExceeded = budgetProgress > 100;

    const onSubmit = (values: BudgetFormValues) => {
        startTransition(async () => {
            const result = await setBudget({
                userId,
                amount: values.amount,
                month: currentMonthKey,
            });

            if (result.success && result.budget) {
                setBudgets(prev => {
                    const existing = prev.find(b => b.month === currentMonthKey);
                    if (existing) {
                        return prev.map(b => b.month === currentMonthKey ? result.budget! : b);
                    }
                    return [...prev, result.budget!];
                });
                toast({ title: "Success", description: "Budget updated successfully." });
            } else {
                toast({ variant: "destructive", title: "Error", description: result.message });
            }
        });
    };
    
    const handleMonthChange = (offset: number) => {
        const newMonth = new Date(selectedMonth.setMonth(selectedMonth.getMonth() + offset));
        setSelectedMonth(newMonth);
        const newMonthKey = format(newMonth, "yyyy-MM");
        const newBudget = budgets.find(b => b.month === newMonthKey)?.amount || 0;
        form.setValue("amount", newBudget);
    }
    
    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Set Monthly Budget</CardTitle>
                    <CardDescription>Define your spending limit for the month.</CardDescription>
                </CardHeader>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-center gap-4">
                            <Button type="button" variant="outline" onClick={() => handleMonthChange(-1)}>Prev</Button>
                            <h3 className="text-lg font-semibold">{format(selectedMonth, "MMMM yyyy")}</h3>
                            <Button type="button" variant="outline" onClick={() => handleMonthChange(1)}>Next</Button>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amount">Budget Amount</Label>
                            <Input id="amount" type="number" step="1" {...form.register("amount")} />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Set Budget"}</Button>
                    </CardFooter>
                </form>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Spending Progress</CardTitle>
                    <CardDescription>Your spending vs. budget for {format(selectedMonth, "MMMM yyyy")}.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {currentBudget > 0 ? (
                        <>
                            <Progress value={budgetProgress} className="w-full" />
                            <div className="flex justify-between text-sm">
                                <span className="font-medium text-muted-foreground">Spent: {formatCurrency(monthlyExpenses)}</span>
                                <span className="font-medium">Budget: {formatCurrency(currentBudget)}</span>
                            </div>
                             {budgetExceeded && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Budget Exceeded</AlertTitle>
                                    <AlertDescription>
                                        You have spent {formatCurrency(monthlyExpenses - currentBudget)} over your budget.
                                    </AlertDescription>
                                </Alert>
                            )}
                            {!budgetExceeded && (
                                <p className="text-sm text-muted-foreground">
                                    You have <span className={cn("font-bold", budgetProgress > 80 ? 'text-orange-500' : 'text-green-500')}>{formatCurrency(currentBudget - monthlyExpenses)}</span> remaining.
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="text-center text-muted-foreground py-8">
                            <p>No budget set for this month.</p>
                            <p className="text-xs">Set a budget to track your progress.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
