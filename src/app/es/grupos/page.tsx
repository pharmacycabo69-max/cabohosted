import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Groups } from '@/views';

const t = dict.es.groups;
export const metadata = pageMeta('es', routes.groups, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Groups lang="es" />;
}
