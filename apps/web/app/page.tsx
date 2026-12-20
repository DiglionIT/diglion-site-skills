import { appCopy } from '@/lib/copy/app';

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 md:px-8">
      <h1 className="text-4xl font-semibold tracking-tight">{appCopy.name}</h1>
      <p className="mt-4 max-w-prose text-muted-foreground">{appCopy.description}</p>
    </div>
  );
}
