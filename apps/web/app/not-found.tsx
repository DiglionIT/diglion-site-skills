import Link from 'next/link';
import { BuscaGrande } from '@/components/busca-grande';
import { buttonVariants } from '@/components/ui/button';
import { inicioCopy } from '@/lib/copy/inicio';

export default function NaoEncontrado() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-16 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">{inicioCopy.notFound.title}</h1>
      <p className="max-w-xl text-muted-foreground">{inicioCopy.notFound.text}</p>
      <BuscaGrande />
      <div>
        <Link href="/" className={buttonVariants({ variant: 'outline' })}>
          {inicioCopy.notFound.action}
        </Link>
      </div>
    </div>
  );
}
