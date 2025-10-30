// Actions Composer sida (placeholder)
"use client";

import Link from "next/link";

export default function ActionsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Actions Composer
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Dra och släpp veckoblock, se marginalnytta ΔP
          </p>
        </header>

        <nav className="mb-6 flex gap-4 border-b border-zinc-200 dark:border-zinc-800">
          <Link
            href="/"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Dashboard
          </Link>
          <Link
            href="/vision"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Vision Builder
          </Link>
          <Link
            href="/actions"
            className="pb-2 px-2 border-b-2 border-zinc-900 dark:border-zinc-50 font-medium"
          >
            Actions Composer
          </Link>
          <Link
            href="/intentions"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Intentions & Lambda
          </Link>
        </nav>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
          <p className="text-zinc-600 dark:text-zinc-400">
            Drag-and-drop gränssnitt för att komponera veckoplan kommer snart. För nu används
            standard-actions från katalogen i policyoptimeringen.
          </p>
        </div>
      </div>
    </div>
  );
}

