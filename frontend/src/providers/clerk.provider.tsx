'use client';

import { ClerkProvider } from '@clerk/nextjs';

export function ClerkCustomProvider({
  children,
  ...props
}: React.ComponentProps<typeof ClerkProvider>) {
  return (
    <ClerkProvider
      appearance={{
        cssLayerName: 'clerk',
      }}
      {...props}
    >
      {children}
    </ClerkProvider>
  );
}
