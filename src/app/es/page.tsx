import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Home } from '@/views';

const t = dict.es.home;
export const metadata = pageMeta('es', routes.home, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Home lang="es" />;
}
