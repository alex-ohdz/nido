"use client";

import { Icon } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { iconsMap } from "@/lib";
import { cn } from "@/lib/utils";
import type { Account } from "../types";
import { getAccountTypeIcon } from "../utils/formatters";

interface AccountsOverviewProps {
  accounts: Account[];
}

export function AccountsOverview({ accounts }: AccountsOverviewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <Card className="h-full border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Distribución de cuentas</CardTitle>
            <CardDescription>
              Gestión de cuentas bancarias y efectivo
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="gap-2 text-emerald-600">
            <Icon name={iconsMap.arrowLeftRight} size={16} />
            Transferir
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800"
          >
            <div className="flex items-center gap-4">
              <span
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl text-white bg-blue-600"
                )}
              >
                <Icon name={getAccountTypeIcon(account.type)} size={24} />
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {account.name}
                </p>
                <p className="text-sm capitalize text-slate-500 dark:text-slate-400">
                  {account.type.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-slate-900 dark:text-white">
                {formatCurrency(account.current_balance)}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
