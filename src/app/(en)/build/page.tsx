import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Build } from '@/views';

const t = dict.en.build;
export const metadata = pageMeta('en', routes.build, t.metaTitle, t.metaDesc, false);

export default function Page() {
  return <Build lang="en" />;
}
