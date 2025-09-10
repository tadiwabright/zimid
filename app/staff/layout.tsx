import { StaffLayout } from '@/components/staff-layout';

export default function StaffLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StaffLayout>{children}</StaffLayout>;
}
