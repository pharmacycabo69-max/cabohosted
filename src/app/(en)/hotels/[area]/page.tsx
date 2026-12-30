import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { areas, getAreaBySlug } from '@/data/areas';
import { areaPath } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { AreaPage } from '@/views';

type Props = { params: Promise<{ area: string }> };
export const generateStaticParams = () => areas.map((a) => ({ area: a.slug.en }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getAreaBySlug('en', (await params).area);
  if (!a) return {};
  return pageMeta('en', { en: areaPath('en', a), es: areaPath('es', a) }, a.title.en, a.metaDesc.en);
}

export default async function Page({ params }: Props) {
  const a = getAreaBySlug('en', (await params).area);
  if (!a) notFound();
  return <AreaPage lang="en" area={a} />;
}
