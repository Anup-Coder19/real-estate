import { Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { LISTER_ROLES } from "../utils/constants.js";

import Home from "../pages/Home.jsx";
import Listings from "../pages/Listings.jsx";
import ListingDetail from "../pages/ListingDetail.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import NotFound from "../pages/NotFound.jsx";

import Overview from "../pages/dashboard/Overview.jsx";
import MyListings from "../pages/dashboard/MyListings.jsx";
import PostListing from "../pages/dashboard/PostListing.jsx";
import Favorites from "../pages/dashboard/Favorites.jsx";
import Messages from "../pages/dashboard/Messages.jsx";
import Visits from "../pages/dashboard/Visits.jsx";
import ContactRequests from "../pages/dashboard/ContactRequests.jsx";
import Notifications from "../pages/dashboard/Notifications.jsx";
import Profile from "../pages/dashboard/Profile.jsx";

import AdminListings from "../pages/admin/AdminListings.jsx";
import AdminUsers from "../pages/admin/AdminUsers.jsx";
import AdminReports from "../pages/admin/AdminReports.jsx";

import VerifyEmail from "../pages/VerifyEmail.jsx";
import ForgotPassword from "../pages/Forgotpassword.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="listings" element={<Listings />} />
        <Route path="listings/:id" element={<ListingDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Logged-in area */}
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<Messages />} />
          <Route path="visits" element={<Visits />} />
          <Route path="contact-requests" element={<ContactRequests />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />

          {/* landlord / agent / admin only */}
          <Route element={<ProtectedRoute roles={LISTER_ROLES} />}>
            <Route path="listings" element={<MyListings />} />
            <Route path="listings/new" element={<PostListing />} />
            <Route path="listings/:id/edit" element={<PostListing />} />
          </Route>

          {/* admin only */}
          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route path="admin/listings" element={<AdminListings />} />
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/reports" element={<AdminReports />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
