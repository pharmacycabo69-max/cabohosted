import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Packages } from '@/views';

const t = dict.es.packages;
export const metadata = pageMeta('es', routes.packages, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Packages lang="es" />;
}
