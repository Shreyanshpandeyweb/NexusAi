import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/Homepage";
import Register from "./components/register";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import Login from "./components/login";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "./redux/features/userSlice"; // your Redux slice
import Home from "./pages/Home.jsx"; // Assuming you have a Home component
import KBManager from "./components/KBManager.jsx";
import AskKB from "./components/AskKB.jsx";
import RagChat from "./components/ragChat.jsx";
import OraChat from "./components/oraChat.jsx";
import AgentPlayground from "./components/mcp.jsx";
import EmbeddingManager from "./components/EmbeddingManager.jsx";

const ProtectedRoute = ({ children }) => {
  const email = useSelector((state) => state.user.email);
  if (!email) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const RootRoute = () => {
  const email = useSelector((state) => state.user.email);
  if (email) {
    return <Navigate to="/home" replace />;
  }
  return <Navigate to="/login" replace />;
};

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");
    const name = localStorage.getItem("name");
    const userID = localStorage.getItem("userID");

    if (token && email) {
      dispatch(loginSuccess({ email, name, token, userID })); // set user as logged in
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<RootRoute />} />
        
        <Route path="/local" element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        } />
        <Route path="/home" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/chat" element={
          <ProtectedRoute>
            <OraChat />
          </ProtectedRoute>
        } />
        <Route path="/embedding" element={
          <ProtectedRoute>
            <EmbeddingManager />
          </ProtectedRoute>
        } />
        <Route path="/kb" element={
          <ProtectedRoute>
            <KBManager />
          </ProtectedRoute>
        } />
        <Route path="/askkb" element={
          <ProtectedRoute>
            <AskKB />
          </ProtectedRoute>
        } />
        <Route path="/RagChat" element={
          <ProtectedRoute>
            <RagChat />
          </ProtectedRoute>
        } />
        <Route path="/mcp" element={
          <ProtectedRoute>
            <AgentPlayground />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
