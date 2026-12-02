import { Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { AppProvider } from './contexts/AppContext';
import { AuthProvider } from './features/auth/AuthContext';
import { AuthGate } from './features/auth/AuthGate';
import { AgenciesPage } from './pages/AgenciesPage';
import { ContactsPage } from './pages/ContactsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { GuideEditorPage } from './pages/GuideEditorPage';
import { GuidesListPage } from './pages/GuidesListPage';
import { MediaPage } from './pages/MediaPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { SettingsPage } from './pages/SettingsPage';
import { SourcesPage } from './pages/SourcesPage';

function RootShell() {
  return (
    <SidebarLayout>
      <Outlet />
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
