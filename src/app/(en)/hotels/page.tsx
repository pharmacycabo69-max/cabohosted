import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Hotels } from '@/views';

const t = dict.en.hotels;
export const metadata = pageMeta('en', routes.hotels, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Hotels lang="en" />;
}
