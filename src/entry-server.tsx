import Interior from './routes/Interior';
import Forms from './routes/Inquiries';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';

export function renderRouteHtml(initialPath: string): string {
  return renderToString(<App Interior={Interior} Forms={Forms} initialPath={initialPath} />);
}
