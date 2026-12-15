import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

export const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

export function renderWithRouter(ui: ReactElement, route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]} future={routerFuture}>
      {ui}
    </MemoryRouter>,
  );
}
