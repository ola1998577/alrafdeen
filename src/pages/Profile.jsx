import { useState, useEffect, useContext } from "react";
import "../foldcss/profile.css";
import { AuthContext } from "../context/AuthContext";

export default function Profile() {
  const { fetchProfile, updateProfile, changePassword, deleteAccount, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("edit");
  const [menuOpen, setMenuOpen] = useState(false);

  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [prizes, setPrizes] = useState([]); // to be fetched from backend if available

  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchProfile();
        // data may be { user, spins }
        const user = data.user || data;
        setProfile({ name: user.name, email: user.email, phone: user.phone || "" });
        // map spins to prize entries
        if (Array.isArray(data.spins)) {
          setPrizes(
            data.spins.map((s) => ({
              name: s.wheel_section?.title || s.wheel_section?.prize_name || "",
              date: new Date(s.created_at).toLocaleString(),
              status: s.status === "won" ? "لم يتم التسليم" : "تم التسليم",
            }))
          );
        }
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, [fetchProfile]);

  const handleSave = async () => {
    setError("");
    setMessage("");
    try {
      await updateProfile(profile);
      setMessage("تم حفظ التغييرات");
    } catch (e) {
      setError(e.message || "فشل الحفظ");
    }
  };

  const handleChangePass = async () => {
    setError("");
    setMessage("");
    if (passwords.new !== passwords.confirm) {
      setError("كلمات السر الجديدة غير متطابقة");
      return;
    }
    try {
      await changePassword({
        current_password: passwords.current,
        new_password: passwords.new,
        new_password_confirmation: passwords.confirm,
      });
      setMessage("تم تغيير كلمة السر");
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (e) {
      setError(e.message || "فشل تغيير كلمة السر");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("هل أنت متأكد من حذف الحساب؟")) return;
    try {
      await deleteAccount();
      logout();
    } catch (e) {
      setError(e.message || "فشل حذف الحساب");
    }
  };

  return (
    <div className="profile-container">
      {/* زر يظهر فقط على الموبايل */}
      <button
        className="mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        ☰ القائمة
      </button>

      {/* Sidebar */}
      <div className={`profile-sidebar ${menuOpen ? "show" : ""}`}>
        <h3 className="sidebar-title">حسابي</h3>

        <button
          className={activeTab === "edit" ? "active-btn" : "side-btn"}
          onClick={() => {
            setActiveTab("edit");
            setMenuOpen(false);
          }}
        >
          تعديل البيانات
        </button>

        <button
          className={activeTab === "prizes" ? "active-btn" : "side-btn"}
          onClick={() => {
            setActiveTab("prizes");
            setMenuOpen(false);
          }}
        >
          الجوائز السابقة
        </button>

        <button
          className={activeTab === "password" ? "active-btn" : "side-btn"}
          onClick={() => {
            setActiveTab("password");
            setMenuOpen(false);
          }}
        >
          تغيير كلمة السر
        </button>

        <button
          className="side-btn"
          style={{ background: "#22c55e", color: "#fff", marginTop: "20px" }}
          onClick={() => window.location.href = "/wheel"}
        >
          العودة إلى الدولاب
        </button>

        <button
          className={activeTab === "delete" ? "delete-active" : "delete-btn"}
          onClick={() => {
            setActiveTab("delete");
            setMenuOpen(false);
          }}
        >
          حذف الحساب
        </button>
      </div>

      {/* Content */}
      <div className="profile-content">
        {activeTab === "edit" && (
          <div>
            <h2>تعديل البيانات</h2>
            <input
              className="profile-input"
              placeholder="الاسم"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
            <input
              className="profile-input"
              placeholder="رقم الهاتف"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
            <input
              className="profile-input"
              placeholder="البريد الإلكتروني"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            />
            <button className="save-btn" onClick={handleSave}>
              حفظ التعديلات
            </button>
            {message && <div className="message">{message}</div>}
            {error && <div className="error">{error}</div>}
          </div>
        )}

        {activeTab === "prizes" && (
          <div>
            <h2>الجوائز السابقة</h2>
            <table className="profile-table">
              <thead>
                <tr>
                  <th>اسم الجائزة</th>
                  <th>التاريخ</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {prizes.map((p, i) => (
                  <tr key={i}>
                    <td>{p.name}</td>
                    <td>{p.date}</td>
                    <td>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "password" && (
          <div>
            <h2>تغيير كلمة السر</h2>
            <input
              className="profile-input"
              type="password"
              placeholder="كلمة السر الحالية"
              value={passwords.current}
              onChange={(e) =>
                setPasswords({ ...passwords, current: e.target.value })
              }
            />
            <input
              className="profile-input"
              type="password"
              placeholder="كلمة السر الجديدة"
              value={passwords.new}
              onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
            />
            <input
              className="profile-input"
              type="password"
              placeholder="تأكيد كلمة السر الجديدة"
              value={passwords.confirm}
              onChange={(e) =>
                setPasswords({ ...passwords, confirm: e.target.value })
              }
            />
            <button className="save-btn" onClick={handleChangePass}>
              تغيير كلمة السر
            </button>
            {message && <div className="message">{message}</div>}
            {error && <div className="error">{error}</div>}
          </div>
        )}

        {activeTab === "delete" && (
          <div>
            <h2 className="delete-title">حذف الحساب</h2>
            <p>هذا الإجراء لا يمكن التراجع عنه.</p>
            <button className="delete-btn" onClick={handleDelete}>
              حذف حسابي نهائياً
            </button>
            {error && <div className="error">{error}</div>}
          </div>
        )}
      </div>
    </div>
  );
}