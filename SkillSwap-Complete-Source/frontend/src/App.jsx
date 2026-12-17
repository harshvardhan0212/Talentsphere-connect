import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import DiscoverPage from "./pages/DiscoverPage";
import RequestsPage from "./pages/RequestsPage";
import MyRequestsPage from "./pages/MyRequestsPage";
import MessagesPage from "./pages/MessagesPage";
import ChatPage from "./pages/ChatPage";
import NotificationsPage from "./pages/NotificationsPage";
import NearbyPage from "./pages/NearbyPage";
import ReviewsPage from "./pages/ReviewsPage";
import AiRoadmapPage from "./pages/AiRoadmapPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/roadmap" element={<AiRoadmapPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route
  path="/my-requests"
  element={<MyRequestsPage />}
/>
<Route
  path="/messages"
  element={<MessagesPage />}
/>

<Route
  path="/chat/:userId"
  element={<ChatPage />}
/>

<Route
  path="/notifications"
  element={<NotificationsPage />}
/>

<Route
  path="/nearby"
  element={<NearbyPage />}
/>

<Route
  path="/reviews/:userId"
  element={<ReviewsPage />}
/>

        </Route>


      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
