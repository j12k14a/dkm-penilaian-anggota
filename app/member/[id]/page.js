import MemberReportClient from '@/components/MemberReportClient';
import initialMembers from '@/data/members.json';

export function generateStaticParams() {
  return initialMembers.map((m) => ({
    id: String(m.id),
  }));
}

export default function Page({ params }) {
  return <MemberReportClient memberId={params.id} />;
}
