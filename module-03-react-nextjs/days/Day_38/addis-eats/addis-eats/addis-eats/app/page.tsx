export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Welcome to your app
      </h1>
      <p className="max-w-md text-center text-sm text-gray-500 dark:text-gray-400">
        Edit{" "}
        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs dark:bg-gray-800">
          app/page.tsx
        </code>{" "}
        to get started.
      </p>
    </main>
  );
}