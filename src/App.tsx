import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminAuthProvider } from './components/admin/AdminAuthProvider'
import { PublicLayout } from './components/layout/PublicLayout'
import { PageSkeleton } from './components/ui/States'
import { CommitteePage } from './pages/public/CommitteePage'
import { ContactPage } from './pages/public/ContactPage'
import { DashboardPage } from './pages/public/DashboardPage'
import { GalleryPage } from './pages/public/GalleryPage'
import { HomePage } from './pages/public/HomePage'
import {
  AboutPage,
  CopyrightPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from './pages/public/InfoPages'
import { NotFoundPage } from './pages/public/NotFoundPage'
import { NoticeDetailPage } from './pages/public/NoticeDetailPage'
import { NoticesPage } from './pages/public/NoticesPage'
import { ProgramsPage } from './pages/public/ProgramsPage'
import { SubjectDetailPage } from './pages/public/SubjectDetailPage'

// Lazy-load Admin bundle so public student pages stay lightweight on slow internet
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const ManageNoticesPage = lazy(() =>
  import('./pages/admin/ManageNoticesPage').then((m) => ({ default: m.ManageNoticesPage })),
)
const ManageMaterialsPage = lazy(() =>
  import('./pages/admin/ManageMaterialsPage').then((m) => ({ default: m.ManageMaterialsPage })),
)
const ManageProgramsSubjectsPage = lazy(() =>
  import('./pages/admin/ManageProgramsSubjectsPage').then((m) => ({
    default: m.ManageProgramsSubjectsPage,
  })),
)
const ManageGalleryPage = lazy(() =>
  import('./pages/admin/ManageGalleryPage').then((m) => ({ default: m.ManageGalleryPage })),
)
const ManageCommitteePage = lazy(() =>
  import('./pages/admin/ManageCommitteePage').then((m) => ({ default: m.ManageCommitteePage })),
)

export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            {/* Public Routes (no student login required) */}
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="subjects/:slug" element={<SubjectDetailPage />} />
              <Route path="notices" element={<NoticesPage />} />
              <Route path="notices/:slug" element={<NoticeDetailPage />} />
              <Route path="programs" element={<ProgramsPage />} />
              <Route path="gallery" element={<GalleryPage />} />
              <Route path="committee" element={<CommitteePage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="help" element={<HelpPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="terms" element={<TermsPage />} />
              <Route path="copyright" element={<CopyrightPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Isolated Admin Routes (hidden from public navigation & noindex) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="notices" element={<ManageNoticesPage />} />
              <Route path="materials" element={<ManageMaterialsPage />} />
              <Route path="programs" element={<ManageProgramsSubjectsPage />} />
              <Route path="gallery" element={<ManageGalleryPage />} />
              <Route path="committee" element={<ManageCommitteePage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AdminAuthProvider>
  )
}
