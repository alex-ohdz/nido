"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FinanceTransaction } from "../types";

interface RecentTransactionsProps {
  transactions: FinanceTransaction[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader>
        <CardTitle className="text-lg">Actividad reciente</CardTitle>
        <CardDescription>
          Movimientos que reflejan la misma priorización del prototipo nido-diseno.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Movimiento</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Método</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead className="text-right">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-medium text-slate-900 dark:text-white">
                  {transaction.description}
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {transaction.date}
                  </p>
                </TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell className="text-slate-500 dark:text-slate-400">
                  {transaction.method}
                </TableCell>
                <TableCell
                  className={`text-right font-semibold ${
                    transaction.type === "income"
                      ? "text-emerald-600"
                      : "text-rose-500"
                  }`}
                >
                  {transaction.type === "income" ? "" : "-"}
                  {formatCurrency(Math.abs(transaction.amount))}
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      transaction.status === "Completado"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                    }`}
                  >
                    {transaction.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
