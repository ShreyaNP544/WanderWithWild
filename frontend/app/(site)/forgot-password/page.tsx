import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { getCurrentUser } from '@/lib/api';
import { safePath } from '@/lib/format';

export const metadata: Metadata = { title: 'Reset your password' };

export default async function ForgotPasswordPage({ searchParams }: PageProps<'/forgot-password'>) {
  const next = safePath((await searchParams).next);
  if (await getCurrentUser()) redirect(next);
  return <AuthForm mode="forgot" next={next} />;
}
