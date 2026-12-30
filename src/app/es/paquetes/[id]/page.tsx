import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPackage } from '@/data/packages';
import { packagePath } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { PackagePage, packageParams } from '@/views';

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = packageParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPackage((await params).id);
  if (!p) return {};
  return pageMeta('es', { en: packagePath('en', p.id), es: packagePath('es', p.id) }, p.title.es, `${p.promise.es} ${p.description.es}`);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!getPackage(id)) notFound();
  return <PackagePage lang="es" id={id} />;
}
