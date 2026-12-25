import { Loader2 } from 'lucide-react';

export default function Loading(){
  return <div role="status" className="flex min-h-[55vh] gap-3 items-center justify-center"><Loader2 className="animate-spin"/>Chargement…</div>;
}
