"use client";

import { useState, useEffect } from "react";
import { FinanceSummary, MonthlyChartCard } from "@/features/finanzas";
import { useAuth } from "@/contexts/AuthContext";
import { getTotalBalance } from "@/features/finanzas/api/accounts";
import { getTransactions, getMonthSummary, getYearlySummary } from "@/features/finanzas/api/transactions";
import { getBudgets } from "@/features/finanzas/api/budgets";
import { getSavingsGoals } from "@/features/finanzas/api/goals";
import type { FinanceStat } from "@/features/finanzas/types";

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

export default function FinanzasDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<FinanceStat[]>([]);
  const [yearlyData, setYearlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    if (!user) return;
    console.log('Loading dashboard for user:', user.id);
    setLoading(true);

    try {
      const currentDate = new Date();
      const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      const currentYear = currentDate.getFullYear();
      console.log('Current month:', currentMonth);

      const [balance, monthSummary, budgets, goals, yearlyStats] = await Promise.all([
        getTotalBalance(user.id),
        getMonthSummary(user.id, currentMonth),
        getBudgets(user.id),
        getSavingsGoals(user.id),
        getYearlySummary(user.id, currentYear)
      ]);

      console.log('Dashboard data loaded:', { balance, monthSummary, budgets, goals, yearlyStats });

      const totalIncome = monthSummary?.income || 0;
      const totalExpenses = monthSummary?.expense || 0;
      const totalBudget = budgets?.reduce((sum, b) => sum + b.monthly_limit, 0) || 0;
      const totalSavingsAccumulated = goals?.reduce((sum, g) => sum + g.accumulated, 0) || 0;

      const dashboardStats: FinanceStat[] = [
        {
          label: "Balance Total",
          value: balance || 0,
          trend: "up",
          percentage: 8.2,
          icon: "mdi:wallet",
          color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
        },
        {
          label: "Ingresos del Mes",
          value: totalIncome,
          trend: "up",
          percentage: 12.5,
          icon: "mdi:trending-up",
          color: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
        },
        {
          label: "Gastos del Mes",
          value: totalExpenses,
          trend: "down",
          percentage: 3.1,
          icon: "mdi:trending-down",
          color: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
        },
        {
          label: "Ahorros Acumulados",
          value: totalSavingsAccumulated,
          trend: "up",
          percentage: 15.3,
          icon: "mdi:piggy-bank",
          color: "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
        },
      ];

      setStats(dashboardStats);
      setYearlyData(yearlyStats);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Set default stats in case of error
      setStats([
        { label: "Balance Total", value: 0, trend: "up", percentage: 0, icon: "mdi:wallet", color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
        { label: "Ingresos del Mes", value: 0, trend: "up", percentage: 0, icon: "mdi:trending-up", color: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" },
        { label: "Gastos del Mes", value: 0, trend: "down", percentage: 0, icon: "mdi:trending-down", color: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" },
        { label: "Ahorros Acumulados", value: 0, trend: "up", percentage: 0, icon: "mdi:piggy-bank", color: "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
      ]);
      setYearlyData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('Dashboard - user:', user);
    if (user) {
      loadDashboard();
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center p-12">
          <p className="text-slate-600 dark:text-slate-400">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FinanceSummary stats={stats} />
      <MonthlyChartCard data={yearlyData} />
    </div>
  );
}
