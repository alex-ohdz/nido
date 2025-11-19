import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FinanzasConfiguracionPage() {
  return (
    <Card className="border-slate-200/70 bg-white/90 dark:border-slate-800 dark:bg-slate-900/70">
      <CardHeader>
        <CardTitle>Configuración</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Ajusta las preferencias de finanzas desde aquí. Próximamente podrás
          personalizar cuentas, categorías y notificaciones.
        </p>
      </CardContent>
    </Card>
  );
}
