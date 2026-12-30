import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { How } from '@/views';

const t = dict.es.how;
export const metadata = pageMeta('es', routes.how, t.metaTitle, t.metaDesc);

export default function Page() {
  return <How lang="es" />;
}
