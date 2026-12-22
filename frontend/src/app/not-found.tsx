'use client';

import {
  StatusScreen,
  statusActionPrimary,
  statusActionSecondary,
} from '@/components/common/StatusScreen';
import { ArrowRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const FourObjects = dynamic(() => import('@/components/ui/objects/objects'), { ssr: false });

export default function NotFound() {
  return (
    <StatusScreen
      code='404'
      eyebrow='Not found'
      title='This page does not exist'
      message='The link may be old, or the sheet it points to was deleted. Open a new sheet, or pick one from your library.'
      topSlot={
        <div className='flex flex-col items-center gap-3'>
          <FourObjects />
        </div>
      }
      actions={
        <>
          <Link href='/2d' className={statusActionPrimary}>
            Open a sheet
            <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
          </Link>
          <Link href='/library' className={statusActionSecondary}>
            Your library
          </Link>
        </>
      }
    />
  );
}
