'use client';

import { fadeUp } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { canvaKind } from '@/interface';
import { CanvasDto } from '@/lib/api';
import { motion } from 'framer-motion';
import { Copy, Loader2, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { ProjectTileFallback } from './ProjectTileFallback';

const KIND_LABEL = { '2d': '2D graph', '3d': '3D surface', geometry: 'Construction' } as const;
const KIND_DOT = {
  '2d': 'var(--plot-1)',
  '3d': 'var(--plot-3)',
  geometry: 'var(--plot-2)',
} as const;

export function ProjectCard({
  project,
  onRename,
  onDuplicate,
  onDelete,
}: {
  project: CanvasDto;
  onRename: (id: string, title: string) => Promise<void>;
  onDuplicate: (project: CanvasDto) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const kind = canvaKind(project);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [isSaving, setIsSaving] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const href = `/${project.dimension}/${project.id}?mode=edit`;
  const hasThumbnail = !!project.thumbnail_url && !thumbnailFailed;

  const commitRename = async () => {
    const next = title.trim();
    if (!next || next === project.title) {
      setTitle(project.title);
      setRenaming(false);
      return;
    }
    setIsSaving(true);
    try {
      await onRename(project.id, next);
      setRenaming(false);
    } catch {
      setTitle(project.title);
    } finally {
      setIsSaving(false);
    }
  };

  const cancelRename = () => {
    setTitle(project.title);
    setRenaming(false);
  };

  const handleDuplicate = async () => {
    setIsDuplicating(true);
    try {
      await onDuplicate(project);
    } finally {
      setIsDuplicating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(project.id);
      setConfirmOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.li
      variants={fadeUp}
      className='group border-border bg-surface-raised hover:border-foreground/20 relative isolate flex flex-col overflow-hidden rounded-lg border transition-colors'
    >
      <Link href={href} className='absolute inset-0 z-0' aria-label={`Open ${project.title}`} />

      <figure className='border-border bg-background pointer-events-none relative z-10 aspect-16/10 overflow-hidden border-b'>
        {hasThumbnail ? (
          <img
            src={project.thumbnail_url}
            alt=''
            className='size-full object-cover'
            onError={() => setThumbnailFailed(true)}
          />
        ) : (
          <ProjectTileFallback kind={kind} />
        )}
      </figure>

      <div className='pointer-events-none absolute top-2.5 right-2.5 z-20'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='outline'
              aria-label={`More for ${project.title}`}
              className='bg-surface-raised text-muted-foreground hover:text-foreground pointer-events-auto size-7 cursor-pointer transition-colors'
            >
              <MoreVertical className='size-3.5' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                setRenaming(true);
                requestAnimationFrame(() => inputRef.current?.select());
              }}
            >
              <Pencil className='mr-2 size-3.5' />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => handleDuplicate()} disabled={isDuplicating}>
              <Copy className='mr-2 size-3.5' />
              {isDuplicating ? 'Duplicating…' : 'Duplicate'}
            </DropdownMenuItem>
            <DropdownMenuItem
              className='text-destructive focus:text-destructive'
              onSelect={(e) => {
                e.preventDefault();
                setConfirmOpen(true);
              }}
            >
              <Trash2 className='mr-2 size-3.5' />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='pointer-events-none relative z-10 flex flex-1 flex-col gap-2 p-3.5'>
        <div className='flex items-start justify-between gap-2 pr-7'>
          {renaming ? (
            <Input
              ref={inputRef}
              value={title}
              autoFocus
              disabled={isSaving}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              aria-label='Project title'
              className='pointer-events-auto h-7 text-sm'
            />
          ) : (
            <h3 className='text-foreground line-clamp-1 text-sm font-semibold tracking-tight'>
              {project.title}
            </h3>
          )}
          {isSaving && (
            <Loader2 className='text-muted-foreground mt-1 size-3.5 shrink-0 animate-spin' />
          )}
        </div>

        <div className='flex flex-wrap items-center gap-2 text-xs'>
          <span className='text-muted-foreground inline-flex items-center gap-1.5'>
            <span
              aria-hidden='true'
              className='size-1.5 rounded-full'
              style={{ backgroundColor: KIND_DOT[kind] }}
            />
            {KIND_LABEL[kind]}
          </span>
          <span className='text-muted-foreground/70'>
            {new Date(project.updatedAt).toLocaleDateString()}
          </span>
          {project.visibility === 'PUBLIC' && (
            <span className='text-muted-foreground inline-flex items-center gap-1.5'>
              <span aria-hidden='true' className='bg-plot-3 size-1.5 rounded-full' />
              Shared
            </span>
          )}
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{project.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project for good. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isDeleting}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.li>
  );
}
