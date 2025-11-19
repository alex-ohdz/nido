export default function FinanzasCuentasPage() {
  return (
    <div className="space-y-6">
      {/* Resumen de cuentas */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Saldo Total</div>
          <div className="text-slate-500 dark:text-slate-400 text-xs mb-3">
            Suma de todas las cuentas activas
          </div>
          <div className="text-3xl font-semibold text-cyan-500">2500,00 €</div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Cuentas Activas</div>
          <div className="text-slate-500 dark:text-slate-400 text-xs mb-3">
            Número de cuentas en uso
          </div>
          <div className="text-3xl font-semibold text-emerald-500">3</div>
        </div>
      </div>
    </div>
  );
}
