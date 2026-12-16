import Image from 'next/image';

export function Logo({ className = 'h-9 w-auto' }: { className?: string }) {
  return <Image src="/logo.svg" alt="Wander With Wild" width={2384} height={684} unoptimized loading="eager" className={className} />;
}
