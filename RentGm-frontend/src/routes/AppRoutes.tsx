import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home/Home";
import Properties from "../pages/Properties/Properties";
import PropertyDetails from "../pages/PropertyDetails/PropertyDetails";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import Dashboard from "../pages/Customer/Dashboard";
import SavedProperties from "../pages/Customer/SavedProperties";
import ViewingRequests from "../pages/Customer/ViewingRequests";
import Messages from "../pages/Customer/Messages";
import ProfileSettings from "../pages/Customer/ProfileSettings";

// This component defines the app's URL routes.
// Each Route matches a path and renders a specific component or placeholder page.
const AppRoutes = () => {
  return (
    <Routes>
      {/* Home page for the main landing page */}
      <Route path="/" element={<Home />} />

      {/* Properties page placeholder */}
      <Route path="/properties" element={<Properties />} />

      <Route path="/properties/:id" element={<PropertyDetails />} />

      {/* About page placeholder */}
      <Route path="/about" element={<div>About Page</div>} />

      {/* Contact page placeholder */}
      <Route path="/contact" element={<div>Contact Page</div>} />

      {/* Login page placeholder */}
      <Route path="/login" element={<Login />} />

      {/* Register page placeholder */}
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/dashboard/saved" element={<SavedProperties />} />

      <Route path="/dashboard/viewings" element={<ViewingRequests />} />

      <Route path="/dashboard/messages" element={<Messages />} />

      <Route path="/dashboard/profile" element={<ProfileSettings />} />
    </Routes>
  );
};

export default AppRoutes;
