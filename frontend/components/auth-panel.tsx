import Image from 'next/image';
import type { ReactNode } from 'react';

/** The photo-and-form card shared by log in, sign up and password reset. */
export function AuthPanel({ image, title, intro, children }: { image: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="panel mx-auto mt-10 grid max-w-md overflow-hidden md:max-w-4xl md:grid-cols-2">
      <div className="relative hidden md:block">
        <Image src={image} alt="" fill priority sizes="28rem" className="object-cover" />
      </div>
      <div className="p-8 md:px-10 md:py-12">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="muted mt-2">{intro}</p>
        {children}
      </div>
    </div>
  );
}
