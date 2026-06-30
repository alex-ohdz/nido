import type { DashboardCard } from '../types';
import { Card } from './Card';

interface CardGridProps {
  cards: DashboardCard[];
}

export function CardGrid({ cards }: CardGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => (
        <Card key={card.title} {...card} />
      ))}
    </div>
  );
}
