'use client';

import { useRef } from 'react';
import { useServerInsertedHTML } from 'next/navigation';

export function StoreThemeBootstrap({ script }: { script: string }) {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return (
      <script
        id="store-theme-bootstrap"
        dangerouslySetInnerHTML={{ __html: script }}
      />
    );
  });
  return null;
}
