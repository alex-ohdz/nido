export interface SavingsGoal {
  id: string;
  name: string;
  description: string;
  target: number;
  accumulated: number;
  dueDate: string;
  priority: "Alta" | "Media" | "Baja";
  icon: string;
}
