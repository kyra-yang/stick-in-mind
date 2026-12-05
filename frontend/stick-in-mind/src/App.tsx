import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthProvider from "./services/AuthContext";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
    return (
    <AuthProvider>
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/"
                    element={<ProtectedRoute> <Dashboard /> </ProtectedRoute>}
                />
                <Route
                    path="/profile"
                    element={<ProtectedRoute> <ProfilePage /> </ProtectedRoute>}
                />
                <Route
                    path="/settings"
                    element={<ProtectedRoute> <SettingsPage /> </ProtectedRoute>}
                />
            </Routes>
        </BrowserRouter>
    </AuthProvider>
    );
}