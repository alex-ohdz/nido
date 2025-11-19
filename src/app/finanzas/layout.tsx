import { ReactNode } from "react";
import { FinanzasLayout } from "@/features/finanzas";

export default function FinanzasModuleLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <FinanzasLayout>{children}</FinanzasLayout>;
}
