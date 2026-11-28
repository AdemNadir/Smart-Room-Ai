import { PageHeader } from "@/components/PageHeader";
import { ComingNext } from "@/components/ComingNext";
import { useDocumentTitle } from "@/lib/useDocumentTitle";

export function AdminPlaceholderPage({ title, lead }: { title: string; lead: string }) {
  useDocumentTitle(title);
  return (
    <>
      <PageHeader title={title} lead={lead} />
      <ComingNext>{lead} This section is listed in administration but is not implemented in the current dataset layer.</ComingNext>
    </>
  );
}
