import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAdmin, RequireAuth, RequireGuest } from '@/app/router/guards';
import { AuthPage } from '@/pages/auth/AuthPage';
import { MaterialsPage } from '@/pages/materials/MaterialsPage';
import { MaterialDetailPage } from '@/pages/material-detail/MaterialDetailPage';
import { StudentsPage } from '@/pages/students/StudentsPage';
import { StudentDetailPage } from '@/pages/student-detail/StudentDetailPage';
import { StudentEditPage } from '@/pages/student-edit/StudentEditPage';
import { NotFoundPage } from '@/pages/not-found/NotFoundPage';
import { AppShell } from '@/widgets/header/AppShell';

export function AppRouter() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        {/* Guest-only */}
        <Route element={<RequireGuest />}>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/*" element={<AuthPage />} />
        </Route>

        {/* Auth-required */}
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/materials" replace />} />

            <Route path="/materials" element={<MaterialsPage />} />
            <Route path="/materials/section/:sectionId" element={<MaterialsPage />} />
            <Route path="/materials/material/:materialId" element={<MaterialDetailPage />} />

            {/* Admin-only */}
            <Route element={<RequireAdmin />}>
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/students/:studentId" element={<StudentDetailPage />} />
              <Route path="/students/:studentId/edit" element={<StudentEditPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/materials" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
