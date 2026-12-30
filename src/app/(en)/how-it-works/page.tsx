import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { How } from '@/views';

const t = dict.en.how;
export const metadata = pageMeta('en', routes.how, t.metaTitle, t.metaDesc);

export default function Page() {
  return <How lang="en" />;
}
