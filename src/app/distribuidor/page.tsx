import { SectionPage } from '@/components/ui';
import { iconsMap } from '@/lib';
import { DistribuidorPanel } from '@/features/distribuidor';

export default function DistribuidorPage() {
  return (
    <SectionPage icon={iconsMap.distribuidor} title="Distribuidor" iconColor="text-blue-600">
      <DistribuidorPanel />
    </SectionPage>
  );
}
