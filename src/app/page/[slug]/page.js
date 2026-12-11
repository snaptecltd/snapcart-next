import { notFound, permanentRedirect } from 'next/navigation';
import { getBusinessPage } from '@/lib/api/global.service';
import { withSearchParams } from '@/lib/utils/category-seo';

export default async function BusinessPageAlias({ params, searchParams }) {
  const { slug } = await params;
  if (!await getBusinessPage(slug)) notFound();
  permanentRedirect(withSearchParams(`/business-page/${encodeURIComponent(slug)}`, await searchParams));
}
