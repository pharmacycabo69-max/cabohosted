import { dict } from '@/i18n/dict';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { PayDone, type PayProps } from '@/views/pay';

export const metadata = pageMeta('en', routes.payDone, dict.en.pay.metaTitle, dict.en.pay.metaDesc, false);

export default function Page(props: PayProps) {
  return <PayDone lang="en" {...props} />;
}
