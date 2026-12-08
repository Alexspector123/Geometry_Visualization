'use client';

import UserAvatar from '@/components/common/avatar/user-avatar';
import { fadeUp, staggerContainer } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import { useUser } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Calendar, Mail } from 'lucide-react';

const JOIN_DATE_FORMAT: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };

export function ProfileHeader() {
  const { user, isSignedIn } = useUser();

  const name = isSignedIn ? (user.fullName ?? user.username ?? 'Your library') : 'Guest';
  const email = isSignedIn ? user.primaryEmailAddress?.emailAddress : undefined;
  const joined = isSignedIn
    ? new Date(user.createdAt ?? Date.now()).toLocaleDateString('en-US', JOIN_DATE_FORMAT)
    : undefined;

  return (
    <div className='border-border bg-muted/30 border-b'>
      <motion.div
        className='mx-auto flex max-w-7xl items-center gap-6 px-4 py-8 lg:px-6'
        initial='hidden'
        animate='visible'
        variants={staggerContainer(0.1)}
      >
        <motion.div variants={fadeUp}>
          <UserAvatar
            user={{ id: user?.id ?? 'guest', name, email: email ?? '', imageUrl: user?.imageUrl }}
            className='size-16'
          />
        </motion.div>
        <motion.div variants={fadeUp} className='flex flex-col gap-1'>
          <h1 className='text-foreground text-xl font-bold tracking-tight'>{name}</h1>
          <div className='text-muted-foreground flex flex-wrap items-center gap-4 font-mono text-xs'>
            {email && (
              <span className='flex items-center gap-1.5'>
                <Mail className='size-3.5' />
                {email}
              </span>
            )}
            {joined && (
              <span className='flex items-center gap-1.5'>
                <Calendar className='size-3.5' />
                Joined {joined}
              </span>
            )}
          </div>
        </motion.div>
        <motion.div variants={fadeUp} className='ml-auto'>
          <Button
            variant='outline'
            size='lg'
            className='rounded font-mono text-xs transition-all duration-200 ease-out hover:-translate-y-0.5'
          >
            Edit profile
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
