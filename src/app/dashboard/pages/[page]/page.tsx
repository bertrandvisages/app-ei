import { notFound } from "next/navigation";
import { getSitePage } from "@/lib/site-pages";
import { PageZonesEditor } from "@/components/page-zones-editor";

export default async function SitePageEditor({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const def = getSitePage(page);
  if (!def) notFound();

  return <PageZonesEditor pageKey={def.key} />;
}
