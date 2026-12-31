import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { Pay, type PayProps } from '@/views/pay';

export const metadata = pageMeta('es', routes.pay, dict.es.pay.metaTitle, dict.es.pay.metaDesc, false);

export default function Page(props: PayProps) {
  return <Pay lang="es" {...props} />;
}
