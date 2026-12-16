import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getCurrentUser } from '@/lib/api';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader user={await getCurrentUser()} />
      <main className="shell flex-1 pb-20">{children}</main>
      <SiteFooter />
    </div>
  );
}
