import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Legal } from '@/views';

const t = dict.es.legal;
export const metadata = pageMeta('es', routes.legal, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Legal lang="es" />;
}
