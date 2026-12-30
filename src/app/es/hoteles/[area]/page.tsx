import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { areas, getAreaBySlug } from '@/data/areas';
import { areaPath } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { AreaPage } from '@/views';

type Props = { params: Promise<{ area: string }> };
export const generateStaticParams = () => areas.map((a) => ({ area: a.slug.es }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getAreaBySlug('es', (await params).area);
  if (!a) return {};
  return pageMeta('es', { en: areaPath('en', a), es: areaPath('es', a) }, a.title.es, a.metaDesc.es);
}

export default async function Page({ params }: Props) {
  const a = getAreaBySlug('es', (await params).area);
  if (!a) notFound();
  return <AreaPage lang="es" area={a} />;
}
