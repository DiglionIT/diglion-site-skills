import { Logo } from '@/components/brand/logo';
import { appCopy } from '@/lib/copy/app';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 px-6 py-10">
      <Logo />
      <h1 className="text-4xl font-semibold tracking-tight">{appCopy.name}</h1>
      <p className="max-w-prose text-muted-foreground">{appCopy.description}</p>
    </main>
  );
}
