import { DEPARTMENTS } from "@/lib/data";
import DeptDetail from "@/components/DeptDetail";

export function generateStaticParams() {
  return DEPARTMENTS.map((d) => ({ id: d.id }));
}

export default async function DeptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DeptDetail id={id} />;
}
