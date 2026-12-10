import React, { Suspense, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PageSkeleton } from '../components/ui/PageSkeleton';
import { prefetchWhenIdle } from '../app/routes/lazyPages';

// Public layout: navbar + footer stay; only the content area shows a placeholder while loading
export const PublicLayout: React.FC = () => {
  useEffect(() => {
    // Likely next steps for a visitor
    prefetchWhenIdle(['/register', '/status', '/compliance', '/login']);
  }, []);
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />
      <div className="flex-1">
        <Suspense fallback={<PageSkeleton variant="public" />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
};

/** Full-screen pages without navigation (Administrator / Staff Login) */
export const BareLayout: React.FC = () => (
  <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
    <Outlet />
  </Suspense>
);
