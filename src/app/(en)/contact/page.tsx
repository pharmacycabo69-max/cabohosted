import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Contact } from '@/views';

const t = dict.en.contact;
export const metadata = pageMeta('en', routes.contact, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Contact lang="en" />;
}
