'use client';

import UserAvatar from '@/components/common/avatar/user-avatar';
import { fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import { readLocalDraft } from '@/hooks/useWorkspacePersistence';
import { SignInButton, useClerk, useUser } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function ProfileHeader() {
  const { user, isSignedIn, isLoaded } = useUser();
  const { openUserProfile } = useClerk();
  const [localDraft, setLocalDraft] = useState<ReturnType<typeof readLocalDraft>>(null);

  // Local storage only exists on the client, so this reads after mount.
  useEffect(() => {
    if (!isLoaded || isSignedIn) return;
    setLocalDraft(readLocalDraft());
  }, [isLoaded, isSignedIn]);

  const name = isSignedIn ? (user.fullName ?? user.username ?? 'Your library') : 'Guest';

  return (
    <div className='border-border bg-surface border-b'>
      <motion.div
        className='mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-4 py-8 lg:px-6'
        initial='hidden'
        animate='visible'
        variants={staggerContainer(0.1)}
      >
        <motion.div variants={fadeUp}>
          <UserAvatar
            user={{ id: user?.id ?? 'guest', name, email: '', imageUrl: user?.imageUrl }}
            className='size-14'
          />
        </motion.div>

        <motion.div variants={fadeUp} className='flex h-full min-w-0 items-center justify-between'>
          <h1 className='text-foreground text-xl font-bold tracking-tight'>{name}</h1>
        </motion.div>

        <motion.div variants={fadeUp} className='ml-auto flex items-center gap-2'>
          {!isSignedIn && localDraft && (
            <Button variant='outline' size='lg' asChild className='rounded-lg'>
              <Link href={`/${localDraft.dimension}`}>Resume your project</Link>
            </Button>
          )}
          <Button
            size='lg'
            asChild
            className='bg-action text-action-foreground rounded-lg font-semibold hover:brightness-110'
          >
            <Link href='/2d'>
              <Plus className='size-4' />
              New project
            </Link>
          </Button>
          {isSignedIn ? (
            <Button
              variant='outline'
              size='lg'
              onClick={() => openUserProfile()}
              className='cursor-pointer rounded-lg'
            >
              <Pencil className='size-4' />
              Edit profile
            </Button>
          ) : (
            <SignInButton>
              <Button variant='outline' size='lg' className='rounded-lg'>
                Sign in
              </Button>
            </SignInButton>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
