import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Partners } from '@/views';

const t = dict.es.partners;
export const metadata = pageMeta('es', routes.partners, t.metaTitle, t.metaDesc);

export default function Page() {
  return <Partners lang="es" />;
}
