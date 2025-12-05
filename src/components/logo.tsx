import { Fuel } from 'lucide-react';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-primary">
      <Fuel className="h-6 w-6" />
      <span className="">A.M ALFA</span>
    </Link>
  );
}
