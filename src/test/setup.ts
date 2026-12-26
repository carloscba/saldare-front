import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom no implementa window.matchMedia; MUI (useMediaQuery, useColorScheme
// con modo "system") lo requiere. El stub permite a los tests controlar el
// viewport reescribiendo `matches` según la query.
if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })),
  });
}
