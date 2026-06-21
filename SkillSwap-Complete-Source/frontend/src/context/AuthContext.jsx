import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
const TOKEN_KEY = "skillswap_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const persistSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  };

  const register = async (formData) => {
    const { data } = await api.post("/auth/register", formData);
    persistSession(data);
    return data;
  };

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    persistSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const getProfile = useCallback(async () => {
    const { data } = await api.get("/profile");
    setUser(data.profile);
    return data.profile;
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const { data } = await api.put("/profile", profileData);
    setUser(data.profile);
    return data;
  }, []);

  const uploadProfileImage = useCallback(async (imageFile) => {
    const formData = new FormData();
    formData.append("profileImage", imageFile);

    const { data } = await api.post("/profile/image", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    setUser(data.profile);
    return data;
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    getProfile,
    updateProfile,
    uploadProfileImage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
