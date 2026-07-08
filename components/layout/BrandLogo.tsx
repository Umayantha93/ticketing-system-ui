import Link from 'next/link';
import { Bus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  href?: string;
  textClassName?: string;
  iconClassName?: string;
  containerClassName?: string;
}

export default function BrandLogo({
  href = '/',
  textClassName,
  iconClassName,
  containerClassName,
}: BrandLogoProps) {
  const content = (
    <>
      <div className={cn('rounded-xl p-1.5 bg-secondary shadow-sm', iconClassName)}>
        <Bus className="h-5 w-5 text-white" />
      </div>
      <span className={cn('font-bold tracking-tight', textClassName)}>
        Bookකරා
      </span>
    </>
  );

  if (!href) {
    return <div className={cn('flex items-center gap-2.5', containerClassName)}>{content}</div>;
  }

  return (
    <Link href={href} className={cn('flex items-center gap-2.5', containerClassName)}>
      {content}
    </Link>
  );
}
