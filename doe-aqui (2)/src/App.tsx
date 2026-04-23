/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import Explore from "./pages/Explore";
import MyDonations from "./pages/MyDonations";
import Conversations from "./pages/Conversations";
import CreateDonation from "./pages/CreateDonation";
import DonationDetails from "./pages/DonationDetails";
import Profile from "./pages/Profile";
import ChatDetail from "./pages/ChatDetail";
import Login from "./pages/Login";
import Notifications from "./pages/Notifications";
import OwnerDashboard from "./pages/OwnerDashboard";
import Settings from "./pages/Settings";

const queryClient = new QueryClient();

export default function App() {
  const isLoggedIn = localStorage.getItem("user_logged_in") === "true" || sessionStorage.getItem("user_logged_in") === "true";

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={isLoggedIn ? <Explore /> : <Navigate to="/login" replace />} />
          <Route path="/chats" element={isLoggedIn ? <Conversations /> : <Navigate to="/login" replace />} />
          <Route path="/meus-itens" element={isLoggedIn ? <MyDonations /> : <Navigate to="/login" replace />} />
          <Route path="/nova-doacao" element={isLoggedIn ? <CreateDonation /> : <Navigate to="/login" replace />} />
          <Route path="/donation/:id" element={isLoggedIn ? <DonationDetails /> : <Navigate to="/login" replace />} />
          <Route path="/perfil" element={isLoggedIn ? <Profile /> : <Navigate to="/login" replace />} />
          <Route path="/notificacoes" element={isLoggedIn ? <Notifications /> : <Navigate to="/login" replace />} />
          <Route path="/chat/:chatId" element={isLoggedIn ? <ChatDetail /> : <Navigate to="/login" replace />} />
          <Route path="/painel-dono" element={isLoggedIn ? <OwnerDashboard /> : <Navigate to="/login" replace />} />
          <Route path="/configuracoes" element={isLoggedIn ? <Settings /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-center" theme="light" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

