import Link from 'next/link';
import Image from 'next/image';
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
      <Image
        src="/bookkara-logo.svg"
        alt="BookKara"
        width={168}
        height={42}
        className={cn('h-9 w-auto', iconClassName)}
        priority
      />
      {textClassName ? <span className={cn('sr-only', textClassName)}>BookKara</span> : null}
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
