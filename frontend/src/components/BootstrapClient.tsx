'use client';

// Loads Bootstrap's JavaScript bundle on the client so interactive components
// (navbar toggler, dropdowns) work. CSS is imported separately in layout.tsx.

import { useEffect } from 'react';

export function BootstrapClient() {
  useEffect(() => {
    // Dynamic import keeps the JS bundle out of the server render.
    import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);

  return null;
}
