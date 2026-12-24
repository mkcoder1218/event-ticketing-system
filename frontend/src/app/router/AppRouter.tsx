import { Ticket } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';

import { RootLayout } from '../../components/layout/RootLayout';

function FoundationShell() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
        <Ticket className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Event Ticketing System
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Frontend foundation initialized and ready for feature modules.
      </p>
    </main>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<FoundationShell />} />
      </Route>
    </Routes>
  );
}
