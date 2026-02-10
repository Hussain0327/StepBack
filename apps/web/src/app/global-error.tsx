"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#fefcf9] text-[#2d2418]">
        <div className="text-center space-y-4 p-8">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-[#8a6d45]">{error.message || "An unexpected error occurred."}</p>
          <button
            onClick={reset}
            className="rounded-2xl bg-[#5c7cfa] px-6 py-2.5 text-white font-medium hover:bg-[#4c6ef5]"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
