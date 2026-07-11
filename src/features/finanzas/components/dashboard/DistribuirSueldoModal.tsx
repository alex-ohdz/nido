"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Icon } from "@/components/ui";
import { iconsMap, fmtEUR, fmtLocalDate } from "@/lib";
import { useDistribuirSueldo } from "@/features/finanzas/hooks/useDistribuirSueldo";
import type { BudgetRow, GoalRow } from "@/features/finanzas/hooks/useDistribuirSueldo";

interface DistribuirSueldoModalProps {
  isOpen:        boolean;
  onClose:       () => void;
  initialIncome: number;
}

const inputCls =
  "w-full px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors text-right";

export function DistribuirSueldoModal({ isOpen, onClose, initialIncome }: DistribuirSueldoModalProps) {
  const { month, budgets, expenseCategories, activeGoals, accounts, loading, save } =
    useDistribuirSueldo();

  const [salary,            setSalary]            = useState("");
  const [budgetRows,        setBudgetRows]        = useState<BudgetRow[]>([]);
  const [goalRows,          setGoalRows]          = useState<GoalRow[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [addingCategory,    setAddingCategory]    = useState(false);
  const [saving,            setSaving]            = useState(false);
  const [done,              setDone]              = useState(false);

  const initializedRef = useRef(false);

  // Initialize salary whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSalary(initialIncome > 0 ? String(initialIncome) : "");
    setDone(false);
  }, [isOpen, initialIncome]);

  // Initialize rows once modal opens + data loads
  useEffect(() => {
    if (!isOpen) { initializedRef.current = false; return; }
    if (initializedRef.current || loading) return;
    initializedRef.current = true;

    setBudgetRows(
      budgets.map((b) => ({
        categoryId:   b.category_id,
        categoryName: b.category?.name ?? expenseCategories.find((c) => c.id === b.category_id)?.name ?? "Categoría",
        categoryIcon: b.category?.icon ?? expenseCategories.find((c) => c.id === b.category_id)?.icon ?? "lucide:tag",
        budgetId:     b.id,
        amount:       String(b.monthly_limit),
      })),
    );

    setGoalRows(
      activeGoals.map((g) => ({
        goalId:      g.id,
        goalName:    g.name,
        goalIcon:    g.icon ?? "mdi:piggy-bank",
        accumulated: g.accumulated,
        target:      g.target,
        amount:      "",
      })),
    );

    if (accounts.length > 0) setSelectedAccountId(accounts[0].id);
  }, [isOpen, loading, budgets, expenseCategories, activeGoals, accounts]);

  const salaryNum = parseFloat(salary) || 0;

  const { totalBudget, totalGoals, totalAssigned } = useMemo(() => {
    const totalBudget = budgetRows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    const totalGoals  = goalRows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    return { totalBudget, totalGoals, totalAssigned: totalBudget + totalGoals };
  }, [budgetRows, goalRows]);

  const remaining   = salaryNum - totalAssigned;
  const assignedPct = salaryNum > 0 ? Math.min((totalAssigned / salaryNum) * 100, 100) : 0;
  const isOver      = remaining < 0;

  const availableCategories = useMemo(
    () => expenseCategories.filter((c) => !budgetRows.some((r) => r.categoryId === c.id)),
    [expenseCategories, budgetRows],
  );

  const monthLabel = useMemo(
    () => fmtLocalDate(month, { month: "long", year: "numeric" }),
    [month],
  );

  const updateBudgetAmount = (categoryId: string, val: string) =>
    setBudgetRows((prev) => prev.map((r) => r.categoryId === categoryId ? { ...r, amount: val } : r));

  const removeBudgetRow = (categoryId: string) =>
    setBudgetRows((prev) => prev.filter((r) => r.categoryId !== categoryId));

  const addCategoryRow = (cat: { id: string; name: string; icon: string | null }) => {
    setBudgetRows((prev) => [
      ...prev,
      { categoryId: cat.id, categoryName: cat.name, categoryIcon: cat.icon ?? "lucide:tag", amount: "" },
    ]);
    setAddingCategory(false);
  };

  const updateGoalAmount = (goalId: string, val: string) =>
    setGoalRows((prev) => prev.map((r) => r.goalId === goalId ? { ...r, amount: val } : r));

  const handleSubmit = async () => {
    if (saving || isOver) return;
    setSaving(true);
    try {
      await save(budgetRows, goalRows, selectedAccountId);
      setDone(true);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-lime-400/10 rounded-lg flex items-center justify-center">
              <Icon name="lucide:split" size={14} className="text-lime-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Distribuir sueldo</h2>
              <p className="text-[10px] text-zinc-500 capitalize">{monthLabel}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
            <Icon name={iconsMap.close} size={15} className="text-zinc-500" />
          </button>
        </div>

        {/* Done state */}
        {done ? (
          <div className="flex flex-col items-center justify-center py-14 gap-4">
            <div className="w-14 h-14 bg-lime-400/10 rounded-2xl flex items-center justify-center">
              <Icon name="lucide:check" size={28} className="text-lime-400" />
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-zinc-100">Distribución aplicada</p>
              <p className="text-xs text-zinc-500 mt-1">Presupuestos y ahorros actualizados</p>
            </div>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-sm font-semibold rounded-lg transition-colors"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">

              {/* Salary input */}
              <div>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-2">
                  Sueldo del mes
                </p>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm font-mono">€</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-7 pr-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-lg font-mono font-bold text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 focus:ring-1 focus:ring-lime-400/20 transition-colors"
                  />
                </div>
              </div>

              {/* Progress bar */}
              {salaryNum > 0 && (
                <div className="space-y-2">
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isOver ? "bg-red-400" : "bg-lime-400"}`}
                      style={{ width: `${assignedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500">
                      Asignado{" "}
                      <span className="font-mono font-semibold text-zinc-300">{fmtEUR(totalAssigned)}</span>
                      {" "}de{" "}
                      <span className="font-mono font-semibold text-zinc-300">{fmtEUR(salaryNum)}</span>
                    </span>
                    <span className={`font-mono font-bold ${isOver ? "text-red-400" : remaining === 0 ? "text-lime-400" : "text-zinc-300"}`}>
                      {isOver ? `${fmtEUR(Math.abs(remaining))} excedido` : `${fmtEUR(remaining)} sin asignar`}
                    </span>
                  </div>
                </div>
              )}

              {/* Budgets section */}
              <div>
                <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-3">
                  Presupuestos
                </p>

                {loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-10 bg-zinc-800/60 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {budgetRows.map((row) => (
                      <BudgetRowItem
                        key={row.categoryId}
                        row={row}
                        salaryNum={salaryNum}
                        onChange={(val) => updateBudgetAmount(row.categoryId, val)}
                        onRemove={() => removeBudgetRow(row.categoryId)}
                      />
                    ))}
                  </div>
                )}

                {/* Add category */}
                {!loading && availableCategories.length > 0 && (
                  <div className="mt-2">
                    {addingCategory ? (
                      <div className="bg-zinc-800/40 border border-zinc-700/50 rounded-xl p-3">
                        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-2">
                          Selecciona categoría
                        </p>
                        <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
                          {availableCategories.map((cat) => (
                            <button
                              key={cat.id}
                              onClick={() => addCategoryRow(cat)}
                              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-zinc-700 text-xs text-zinc-300 transition-colors text-left"
                            >
                              <Icon name={cat.icon ?? "lucide:tag"} size={12} className="text-zinc-500 shrink-0" />
                              {cat.name}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => setAddingCategory(false)}
                          className="mt-2 text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingCategory(true)}
                        className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-400 transition-colors mt-1.5"
                      >
                        <Icon name="lucide:plus" size={12} />
                        Añadir categoría
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Goals section */}
              {activeGoals.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
                      Ahorros
                    </p>
                    {accounts.length > 0 && (
                      <select
                        value={selectedAccountId}
                        onChange={(e) => setSelectedAccountId(e.target.value)}
                        className="text-[10px] bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-400 focus:outline-none focus:border-lime-400/40 transition-colors"
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {loading ? (
                    <div className="space-y-2">
                      {[1, 2].map((i) => (
                        <div key={i} className="h-10 bg-zinc-800/60 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {goalRows.map((row) => (
                        <GoalRowItem
                          key={row.goalId}
                          row={row}
                          salaryNum={salaryNum}
                          onChange={(val) => updateGoalAmount(row.goalId, val)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-zinc-800/60 flex gap-2 shrink-0">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-xl hover:bg-zinc-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={saving || isOver || salaryNum === 0}
                className="flex-1 px-4 py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
                ) : (
                  <>
                    <Icon name="lucide:check" size={14} />
                    Aplicar distribución
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function BudgetRowItem({
  row, salaryNum, onChange, onRemove,
}: {
  row: BudgetRow;
  salaryNum: number;
  onChange: (v: string) => void;
  onRemove: () => void;
}) {
  const pct = salaryNum > 0 && parseFloat(row.amount) > 0
    ? Math.round((parseFloat(row.amount) / salaryNum) * 100)
    : 0;

  return (
    <div className="flex items-center gap-2.5 group">
      <div className="w-6 h-6 bg-zinc-800 rounded-md flex items-center justify-center shrink-0">
        <Icon name={row.categoryIcon} size={11} className="text-zinc-500" />
      </div>
      <span className="flex-1 text-xs text-zinc-300 truncate min-w-0">{row.categoryName}</span>
      {pct > 0 && (
        <span className="text-[10px] text-zinc-600 font-mono shrink-0">{pct}%</span>
      )}
      <input
        type="number"
        step="0.01"
        min="0"
        value={row.amount}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0.00"
        className="w-28 px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 transition-colors text-right"
      />
      <button
        onClick={onRemove}
        className="p-1 text-zinc-700 hover:text-zinc-400 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Icon name="lucide:x" size={11} />
      </button>
    </div>
  );
}

function GoalRowItem({
  row, salaryNum, onChange,
}: {
  row: GoalRow;
  salaryNum: number;
  onChange: (v: string) => void;
}) {
  const pct = salaryNum > 0 && parseFloat(row.amount) > 0
    ? Math.round((parseFloat(row.amount) / salaryNum) * 100)
    : 0;

  const goalPct = row.target && row.target > 0
    ? Math.round((row.accumulated / row.target) * 100)
    : null;

  return (
    <div className="flex items-center gap-2.5">
      <div className="w-6 h-6 bg-zinc-800 rounded-md flex items-center justify-center shrink-0">
        <Icon name={row.goalIcon} size={11} className="text-zinc-500" />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-zinc-300 truncate block">{row.goalName}</span>
        {goalPct !== null && (
          <span className="text-[10px] text-zinc-600">{goalPct}% completado</span>
        )}
      </div>
      {pct > 0 && (
        <span className="text-[10px] text-zinc-600 font-mono shrink-0">{pct}%</span>
      )}
      <input
        type="number"
        step="0.01"
        min="0"
        value={row.amount}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0.00"
        className="w-28 px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-400/60 transition-colors text-right"
      />
    </div>
  );
}
