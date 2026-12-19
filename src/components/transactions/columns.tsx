"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Transaction } from "@/lib/definitions"
import { formatCurrency, cn } from "@/lib/utils"
import { deleteTransaction } from "@/lib/actions"
import { useTransition } from "react"
import { useToast } from "@/hooks/use-toast"
import { TransactionForm } from "./transaction-form"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

const ActionCell = ({ transaction }: { transaction: Transaction }) => {
    const [isPending, startTransition] = useTransition()
    const { toast } = useToast()

    const handleDelete = () => {
        if (!confirm("Are you sure you want to delete this transaction?")) return;

        startTransition(async () => {
            const result = await deleteTransaction(transaction.id);
            if (result.success) {
                toast({
                    title: "Success",
                    description: "Transaction deleted successfully.",
                })
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.message,
                })
            }
        });
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <TransactionForm transactionToEdit={transaction}>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit</DropdownMenuItem>
                </TransactionForm>
                <DropdownMenuItem onClick={handleDelete} disabled={isPending}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}


export const columns: ColumnDef<Transaction>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "date",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
    },
    cell: ({ row }) => new Date(row.getValue("date")).toLocaleDateString(),
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
        return <Badge variant="outline">{row.getValue("category")}</Badge>
    }
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
        const type = row.getValue("type") as string;
        return <Badge variant={type === 'income' ? 'default' : 'secondary'} className={cn(type === 'income' && 'bg-green-500/80')}>{type}</Badge>
    }
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
        return (
          <div className="text-right">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Amount
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
      },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"))
      const type = row.original.type
      
      return <div className={cn("text-right font-medium", type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
        {type === 'income' ? '+' : '-'} {formatCurrency(amount)}
        </div>
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <ActionCell transaction={row.original} />,
  },
]
