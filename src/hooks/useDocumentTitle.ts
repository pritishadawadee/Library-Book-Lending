import { useEffect } from 'react';

/** Gives each page its own title so screen-reader and browser-tab users know where they are. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} | Riverside Library`;
  }, [title]);
}
