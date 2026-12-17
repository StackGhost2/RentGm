import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import Home from "../pages/Home/Home";
import Properties from "../pages/Properties/Properties";
import PropertyDetails from "../pages/PropertyDetails/PropertyDetails";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import VerifyEmail from "../pages/Auth/VerifyEmail";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import ResetPassword from "../pages/Auth/ResetPassword";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import AdminProperties from "../pages/Admin/AdminProperties";
import AdminReports from "../pages/Admin/AdminReports";
import AdminUsers from "../pages/Admin/AdminUsers";
import AdminVerification from "../pages/Admin/AdminVerification";
import CustomerLayout from "../components/customer/CustomerLayout";
import Dashboard from "../pages/Customer/Dashboard";
import SavedProperties from "../pages/Customer/SavedProperties";
import ViewingRequests from "../pages/Customer/ViewingRequests";
import PaymentRequests from "../pages/Customer/PaymentRequests";
import Messages from "../pages/Customer/Messages";
import ProfileSettings from "../pages/Customer/ProfileSettings";
import ProviderDashboard from "../pages/Provider/ProviderDashboard";
import ProviderProperties from "../pages/Provider/ProviderProperties";
import AddProperty from "../pages/Provider/Addproperty";
import ProviderMessages from "../pages/Provider/ProviderMessages";
import ProviderViewings from "../pages/Provider/ProviderViewings";
import ProviderProfile from "../pages/Provider/ProviderProfile";
import ProviderLayout from "../components/provider/ProviderLayout";
import RequireRole from "../components/common/RequireRole";

const CustomerAccess = () => (
  <RequireRole role="customer">
    <CustomerLayout />
  </RequireRole>
);

const ProviderAccess = () => (
  <RequireRole role="provider">
    <ProviderLayout />
  </RequireRole>
);

const AdminAccess = () => (
  <RequireRole role="admin">
    <Outlet />
  </RequireRole>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public pages: available without a customer, admin, or provider portal layout. */}
      <Route path="/" element={<Home />} />
      <Route path="/properties" element={<Properties />} />
      <Route path="/properties/:id" element={<PropertyDetails />} />
      <Route path="/about" element={<Navigate to="/#about" replace />} />
      <Route path="/contact" element={<Navigate to="/" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Customer portal: all child pages share the customer header and sidebar. */}
      <Route path="/customer" element={<CustomerAccess />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="properties" element={<Properties />} />
        <Route path="properties/:id" element={<PropertyDetails />} />
        <Route path="saved" element={<SavedProperties />} />
        <Route path="viewings" element={<ViewingRequests />} />
        <Route path="payments" element={<PaymentRequests />} />
        <Route path="messages" element={<Messages />} />
        <Route path="profile" element={<ProfileSettings />} />
      </Route>

      {/* Admin portal: redirect the portal root to its default dashboard page. */}
      <Route path="/admin" element={<AdminAccess />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="properties" element={<AdminProperties />} />
        <Route path="verifications" element={<AdminVerification />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Provider portal: all pages share the provider navigation and layout. */}
      <Route path="/provider" element={<ProviderAccess />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ProviderDashboard />} />
        <Route path="properties" element={<ProviderProperties />} />
        <Route path="properties/:id/edit" element={<AddProperty />} />
        <Route path="properties/:id/view" element={<PropertyDetails providerView />} />
        <Route path="properties/add" element={<AddProperty />} />
        <Route path="viewings" element={<ProviderViewings />} />
        <Route path="payments" element={<PaymentRequests />} />
        <Route path="messages" element={<ProviderMessages />} />
        <Route path="profile" element={<ProviderProfile />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
