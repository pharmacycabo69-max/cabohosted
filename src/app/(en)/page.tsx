import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Home } from '@/views';

const t = dict.en.home;
export const metadata = pageMeta('en', routes.home, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Home lang="en" />;
}
