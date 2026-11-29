'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main" className="shell section"><h1>Something went wrong.</h1><p>Please try again in a moment.</p><button className="button accent" onClick={reset}>Try again</button></main>;
}
