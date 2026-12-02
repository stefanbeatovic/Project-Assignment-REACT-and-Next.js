'use client';

import { useEffect } from 'react';

export default function InvoiceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex h-full flex-col items-center justify-center">
      <h2 className="text-center text-xl font-semibold">
        Something went wrong.
      </h2>
      <p className="mt-2 text-center text-sm text-gray-600">
        We couldn&apos;t load or update invoices.
      </p>
      <button
        className="mt-4 rounded-lg bg-blue-500 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-400"
        onClick={() => reset()}
      >
        Try again
      </button>
    </main>
  );
}
