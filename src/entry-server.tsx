import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';

export function renderRouteHtml(initialPath: string): string {
  return renderToString(<App initialPath={initialPath} />);
}
