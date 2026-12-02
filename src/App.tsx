
import React from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { DeviceShowcase } from './components/DeviceShowcase.tsx';
import {
  DemoStoreProvider,
  useDemoStore,
} from './context/DemoStoreContext.tsx';

import { AdminLayout } from './layouts/AdminLayout.tsx';

import { AuthPage } from './pages/AuthPage.tsx';
import { CustomerAppPage } from './pages/CustomerAppPage.tsx';
import { CustomerWebsitePage } from './pages/CustomerWebsitePage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { KitchenDisplayPage } from './pages/KitchenDisplayPage.tsx';
import { MenuPage } from './pages/MenuPage.tsx';
import { POSPage } from './pages/POSPage.tsx';
import { ReceptionPage } from './pages/ReceptionPage.tsx';
import { ReportsPage } from './pages/ReportsPage.tsx';
import { ReservationsPage } from './pages/ReservationsPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { StaffPage } from './pages/StaffPage.tsx';
import { SuperAdminPage } from './pages/SuperAdminPage.tsx';
import { TablesPage } from './pages/TablesPage.tsx';
import { TakeawayDeliveryPage } from './pages/TakeawayDeliveryPage.tsx';

function AppRoutes() {
  const { currentUser } = useDemoStore();

  return (
    <Routes>
      {/* Customer portals */}
      <Route
        path="/customer-web"
        element={<CustomerWebsitePage />}
      />

      <Route
        path="/customer-app"
        element={<CustomerAppPage />}
      />

      {/* Authentication */}
      <Route
        path="/login"
        element={<AuthPage />}
      />

      {/* Super Admin */}
      <Route
        path="/super-admin"
        element={
          currentUser?.role === 'SUPER_ADMIN' ? (
            <AdminLayout />
          ) : (
            <AuthPage defaultPortal="SUPER_ADMIN" />
          )
        }
      >
        <Route
          index
          element={<SuperAdminPage />}
        />
      </Route>

      {/* Staff / Restaurant Admin */}
      {!currentUser ? (
        <Route
          path="*"
          element={<AuthPage defaultPortal="HOTEL" />}
        />
      ) : (
        <Route element={<AdminLayout />}>
          <Route
            path="/"
            element={<DashboardPage />}
          />

          <Route
            path="/pos"
            element={<POSPage />}
          />

          <Route
            path="/tables"
            element={<TablesPage />}
          />

          <Route
            path="/kds"
            element={<KitchenDisplayPage />}
          />

          <Route
            path="/reception"
            element={<ReceptionPage />}
          />

          <Route
            path="/reservations"
            element={<ReservationsPage />}
          />

          <Route
            path="/takeaway-delivery"
            element={<TakeawayDeliveryPage />}
          />

          <Route
            path="/menu"
            element={<MenuPage />}
          />

          <Route
            path="/reports"
            element={<ReportsPage />}
          />

          <Route
            path="/staff"
            element={<StaffPage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      )}
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DeviceShowcase>
        <DemoStoreProvider>
          <AppRoutes />
        </DemoStoreProvider>
      </DeviceShowcase>
    </BrowserRouter>
  );
}
