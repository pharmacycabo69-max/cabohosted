import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Groups } from '@/views';

const t = dict.en.groups;
export const metadata = pageMeta('en', routes.groups, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Groups lang="en" />;
}
