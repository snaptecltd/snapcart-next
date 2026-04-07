'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card text-center">
            <div className="card-body py-5">
              <div className="text-danger mb-3" style={{ fontSize: '4rem' }}>
                <i className="fas fa-exclamation-triangle"></i>
              </div>
              <h3>Something went wrong!</h3>
              <p className="text-muted">
                We're experiencing technical difficulties. Please try again later.
              </p>
              <button
                onClick={() => reset()}
                className="btn btn-primary me-2"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}