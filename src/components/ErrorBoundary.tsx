import React, { Component, type ReactNode } from 'react';
import { COMPANY } from '../config/company';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container-fyter py-20" role="alert">
          <div className="max-w-xl">
            <p className="figure-label mb-3">Unexpected error</p>
            <h1 className="page-display mb-4">This page ran into a problem.</h1>
            <p className="mb-8 text-[var(--secondary)]">
              You can reload the page, return home or email{' '}
              <a className="inline-link" href={`mailto:${COMPANY.email}`}>
                {COMPANY.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="/" className="btn-primary">
                Return Home
              </a>
              <button type="button" onClick={() => this.setState({ hasError: false })} className="btn-secondary">
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
