import { InfoPage, infoMetadata } from '@/components/InfoPage';

export const metadata = infoMetadata('privacy');

export default function Page() {
  return <InfoPage name="privacy" />;
}
