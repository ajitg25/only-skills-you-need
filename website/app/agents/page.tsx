import { InfoPage, infoMetadata } from '@/components/InfoPage';

export const metadata = infoMetadata('agents');

export default function Page() {
  return <InfoPage name="agents" />;
}
