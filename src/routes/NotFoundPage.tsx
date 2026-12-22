import React from 'react';
import { DarkPageHero } from '../components/EditorialPrimitives';
import { Link } from '../lib/router';

export function NotFoundPage() {
  return (
    <DarkPageHero
      figure="404"
      label="Page not found"
      title="We couldn’t find that page."
      description="The address may have moved or may not exist. Choose one of the main pages below to continue."
      maxWidthClass="max-w-2xl"
      actions={
        <>
          <Link to="/" className="btn-on-dark">
            Home
          </Link>
          <Link to="/services" className="btn-ghost-dark">
            Services
          </Link>
          <Link to="/contact" className="btn-ghost-dark">
            Contact
          </Link>
        </>
      }
    />
  );
}
