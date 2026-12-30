import { InfoPage, infoMetadata } from '@/components/InfoPage';

export const metadata = infoMetadata('about');

export default function Page() {
  return <InfoPage name="about" />;
}
