import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Legal } from '@/views';

const t = dict.en.legal;
export const metadata = pageMeta('en', routes.legal, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Legal lang="en" />;
}
