import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginRequest,
  registerRequest,
  logoutRequest,
  getProfile,
  updateProfileRequest,
  changePasswordRequest,
  deleteAccountRequest,
  forgotPasswordRequest,
} from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  // authentication state
  const [currentUser, setCurrentUser] = useState(null); // object returned from backend
  const [role, setRole] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // form state is only used by register page; keep it here so validation still works
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // restore session from localStorage
    const storedToken = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("currentUser"));
    const storedRole = localStorage.getItem("userRole");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setCurrentUser(storedUser);
      setRole(storedRole);
    }
    setLoading(false);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    let newErrors = {};

    const nameRegex = /^[A-Za-z\u0600-\u06FF\s]+$/;
    if (!form.name) {
      newErrors.name = "الاسم مطلوب";
    } else if (!nameRegex.test(form.name)) {
      newErrors.name = "الاسم يجب أن يحتوي على حروف فقط";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "البريد الإلكتروني مطلوب";
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = "صيغة البريد الإلكتروني غير صحيحة";
    }

    if (!form.password) {
      newErrors.password = "كلمة السر مطلوبة";
    } else if (form.password.length < 6) {
      newErrors.password = "كلمة السر يجب أن تكون 6 أحرف على الأقل";
    }

    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "كلمتا السر غير متطابقتين";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const register = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await registerRequest({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        password_confirmation: form.confirmPassword,
      });
      // automatically log in after registration
      await login(form.email, form.password);
      navigate("/wheel", { replace: true });
    } catch (err) {
      // backend may return errors object
      alert(err.message || "خطأ عند التسجيل");
    }
  };

  const login = async (email, password) => {
    try {
      const res = await loginRequest({ email, password });
      // assume res contains token and user object
      setToken(res.token);
      localStorage.setItem("token", res.token);
      // fetch user profile to get user data
      let userData = await getProfile();
      // normalize wrapper {user, spins} to plain user object
      if (userData && userData.user) {
        userData = userData.user;
      }
      setCurrentUser(userData);
      const userRole = res.user?.role || userData.role;
      setRole(userRole);
      localStorage.setItem("currentUser", JSON.stringify(userData));
      localStorage.setItem("userRole", userRole);
      localStorage.setItem("currentUserName", userData.name);
      return { ...userData, role: userRole };
    } catch (err) {
      throw err;
    }
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (e) {
      // ignore network errors, just clear local data
    }
    setToken(null);
    setCurrentUser(null);
    setRole(null);
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const fetchProfile = async () => {
    const data = await getProfile();
    // some endpoints return wrapper with user and spins
    if (data && data.user) {
      return data;
    }
    return { user: data };
  };

  const updateProfile = (data) => {
    return updateProfileRequest(data);
  };

  const changePassword = (data) => {
    return changePasswordRequest(data);
  };

  const deleteAccount = () => {
    return deleteAccountRequest();
  };

  const forgotPassword = (email) => {
    return forgotPasswordRequest(email);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        token,
        loading,
        form,
        errors,
        handleChange,
        register,
        login,
        logout,
        fetchProfile,
        updateProfile,
        changePassword,
        deleteAccount,
        forgotPassword,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}