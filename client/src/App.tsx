import { type ComponentType, Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { AppProvider } from './contexts/AppContext';
import { AuthProvider } from './features/auth/AuthContext';
import { AuthGate } from './features/auth/AuthGate';

function lazyNamed<K extends string, T extends Record<K, ComponentType>>(
  loader: () => Promise<T>,
  exportName: K,
) {
  return lazy(() => loader().then((mod) => ({ default: mod[exportName] })));
}

const AgenciesPage = lazyNamed(() => import('./pages/AgenciesPage'), 'AgenciesPage');
const ContactsPage = lazyNamed(() => import('./pages/ContactsPage'), 'ContactsPage');
const DashboardPage = lazyNamed(() => import('./pages/DashboardPage'), 'DashboardPage');
const DocumentsPage = lazyNamed(() => import('./pages/DocumentsPage'), 'DocumentsPage');
const GuideEditorPage = lazyNamed(() => import('./pages/GuideEditorPage'), 'GuideEditorPage');
const GuidesListPage = lazyNamed(() => import('./pages/GuidesListPage'), 'GuidesListPage');
const MediaPage = lazyNamed(() => import('./pages/MediaPage'), 'MediaPage');
const ReportsPage = lazyNamed(() => import('./pages/ReportsPage'), 'ReportsPage');
const ReviewQueuePage = lazyNamed(() => import('./pages/ReviewQueuePage'), 'ReviewQueuePage');
const SettingsPage = lazyNamed(() => import('./pages/SettingsPage'), 'SettingsPage');
const SourcesPage = lazyNamed(() => import('./pages/SourcesPage'), 'SourcesPage');

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full min-h-[240px] items-center justify-center p-8"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[var(--color-action-primary)]" />
    </div>
  );
}

function RootShell() {
  return (
    <SidebarLayout>
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </SidebarLayout>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'guides', element: <GuidesListPage /> },
      { path: 'guides/:slug', element: <GuideEditorPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'agencies', element: <AgenciesPage /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'sources', element: <SourcesPage /> },
      { path: 'media', element: <MediaPage /> },
      { path: 'review-queue', element: <ReviewQueuePage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AuthGate>
          <RouterProvider router={router} />
        </AuthGate>
      </AppProvider>
    </AuthProvider>
  );
}
