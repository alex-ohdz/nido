import { ReactNode } from "react";
import { FinanzasLayout } from "@/features/finanzas/components";

export default function FinanzasModuleLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <FinanzasLayout>{children}</FinanzasLayout>;
}
