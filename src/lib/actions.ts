"use server";

import { z } from "zod";
import { promises as fs } from 'fs';
import path from 'path';
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { setSession, getSession, clearSession } from "./auth";
import { User, Transaction, Budget } from "./definitions";

// Path to our JSON "database"
const dataFilePath = (filename: string) => path.join(process.cwd(), 'src', 'data', filename);

export async function readData<T>(filename: string): Promise<T[]> {
  try {
    const fileContent = await fs.readFile(dataFilePath(filename), 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
}

async function writeData<T>(filename: string, data: T[]): Promise<void> {
  try {
    await fs.writeFile(dataFilePath(filename), JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing to ${filename}:`, error);
  }
}

// --- Auth Actions ---

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export async function login(formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { success: false, message: "Invalid form data." };
  }

  const { email, password } = parsed.data;
  const users = await readData<User>('users.json');
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    redirect('/login?error=Invalid credentials');
  }

  const { password: _, ...userSession } = user;
  await setSession(userSession);
  redirect('/dashboard');
}

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function signup(formData: FormData) {
  const parsed = signupSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { success: false, message: "Invalid form data." };
  }

  const { name, email, password } = parsed.data;
  const users = await readData<User>('users.json');

  if (users.some((u) => u.email === email)) {
    redirect('/signup?error=User already exists');
  }

  const newUser: User = {
    id: String(users.length + 1),
    name,
    email,
    password,
  };

  users.push(newUser);
  await writeData('users.json', users);

  const { password: _, ...userSession } = newUser;
  await setSession(userSession);
  redirect('/dashboard');
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

// --- Transaction Actions ---
const transactionSchema = z.object({
    type: z.enum(["income", "expense"]),
    amount: z.coerce.number().positive(),
    category: z.string().min(1),
    date: z.date(),
    description: z.string().min(1),
});

export async function addTransaction(_: any, values: z.infer<typeof transactionSchema>) {
    const session = await getSession();
    if (!session?.user) return { success: false, message: "Unauthorized" };

    const parsed = transactionSchema.safeParse(values);
    if (!parsed.success) return { success: false, message: "Invalid data" };

    const transactions = await readData<Transaction>('transactions.json');
    const newTransaction: Transaction = {
        id: `txn${Date.now()}`,
        userId: session.user.id,
        ...parsed.data,
        date: parsed.data.date.toISOString(),
    };
    transactions.push(newTransaction);
    await writeData('transactions.json', transactions);
    
    revalidatePath('/dashboard');
    revalidatePath('/transactions');
    revalidatePath('/budget');
    return { success: true, message: "Transaction added" };
}

export async function editTransaction(id: string | undefined, values: z.infer<typeof transactionSchema>) {
    if (!id) return { success: false, message: "Transaction ID is missing" };

    const session = await getSession();
    if (!session?.user) return { success: false, message: "Unauthorized" };

    const parsed = transactionSchema.safeParse(values);
    if (!parsed.success) return { success: false, message: "Invalid data" };

    let transactions = await readData<Transaction>('transactions.json');
    const transactionIndex = transactions.findIndex(t => t.id === id && t.userId === session.user.id);
    
    if (transactionIndex === -1) return { success: false, message: "Transaction not found" };

    transactions[transactionIndex] = {
        ...transactions[transactionIndex],
        ...parsed.data,
        date: parsed.data.date.toISOString(),
    };
    await writeData('transactions.json', transactions);

    revalidatePath('/dashboard');
    revalidatePath('/transactions');
    revalidatePath('/budget');
    return { success: true, message: "Transaction updated" };
}

export async function deleteTransaction(id: string) {
    const session = await getSession();
    if (!session?.user) return { success: false, message: "Unauthorized" };

    let transactions = await readData<Transaction>('transactions.json');
    const updatedTransactions = transactions.filter(t => !(t.id === id && t.userId === session.user.id));

    if (transactions.length === updatedTransactions.length) {
        return { success: false, message: "Transaction not found" };
    }

    await writeData('transactions.json', updatedTransactions);

    revalidatePath('/dashboard');
    revalidatePath('/transactions');
    revalidatePath('/budget');
    return { success: true, message: "Transaction deleted" };
}


// --- Budget Actions ---
const budgetActionSchema = z.object({
    userId: z.string(),
    amount: z.coerce.number().positive(),
    month: z.string().regex(/^\d{4}-\d{2}$/), // YYYY-MM
});

export async function setBudget(values: z.infer<typeof budgetActionSchema>) {
    const session = await getSession();
    if (!session?.user || session.user.id !== values.userId) {
        return { success: false, message: "Unauthorized" };
    }
    
    const parsed = budgetActionSchema.safeParse(values);
    if (!parsed.success) return { success: false, message: "Invalid data" };
    
    const { userId, amount, month } = parsed.data;
    let budgets = await readData<Budget>('budgets.json');
    const budgetIndex = budgets.findIndex(b => b.userId === userId && b.month === month);

    let updatedBudget: Budget;
    if (budgetIndex > -1) {
        budgets[budgetIndex].amount = amount;
        updatedBudget = budgets[budgetIndex];
    } else {
        updatedBudget = {
            id: `bgt${Date.now()}`,
            userId,
            month,
            amount,
        };
        budgets.push(updatedBudget);
    }
    
    await writeData('budgets.json', budgets);
    revalidatePath('/budget');
    revalidatePath('/dashboard');
    return { success: true, message: "Budget set", budget: updatedBudget };
}
