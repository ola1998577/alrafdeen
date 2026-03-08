import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Wheel } from "react-custom-roulette";
import logo from "../assets/logo.png";
import Navbar from "../components/Navbar";
import { getWheelSections, spinWheelRequest } from "../services/api";
import { AuthContext } from "../context/AuthContext";
import '../foldcss/wheel.css';

export default function Wheell() {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const username = JSON.parse(localStorage.getItem("currentUser"))?.name || "User";

  const [sections, setSections] = useState([]);
  const [items, setItems] = useState([]);

  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [selectedPrize, setSelectedPrize] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSections() {
      try {
        const data = await getWheelSections();
        if (Array.isArray(data)) {
          setSections(data);
          setItems(data.map((s) => ({ option: s.title || s.prize_name || "" })));
        } else {
          console.error("Invalid sections data:", data);
        }
      } catch (e) {
        console.error("failed to fetch sections", e);
      }
    }
    loadSections();
  }, []);

  const handleSpin = async () => {
    if (items.length === 0) {
      setMessage("لا توجد أقسام متاحة حاليًا");
      return;
    }
    setMessage("");
    try {
      // Select a random section
      const randomIndex = Math.floor(Math.random() * sections.length);
      const selectedSection = sections[randomIndex];
      const wheel_section_id = selectedSection.id;

      const res = await spinWheelRequest(wheel_section_id);
      // backend response should include prize info or index
      if (res.error) {
        setMessage(res.error);
        return;
      }
      // Use the index from backend if provided, otherwise use the random index
      const index = res.index !== undefined ? res.index : randomIndex;
      setPrizeNumber(index);
      setMustSpin(true);
    } catch (e) {
      console.error(e);
      setMessage(e.message || "حدث خطأ أثناء الدوران");
    }
  };

  const handleStopSpinning = () => {
    setMustSpin(false);
    setSelectedPrize(items[prizeNumber]?.option);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="wheel-container">
      {/* Top-right nav area */}
      <div style={{ width: "100%", display: "flex", justifyContent: "flex-end", alignItems: "center", position: "absolute", top: 0, right: 0, zIndex: 100 }}>
        <Navbar />
      </div>

      {/* Wheel */}
      <div className="wheel-wrapper">
        <Wheel
          mustStartSpinning={mustSpin}
          prizeNumber={prizeNumber}
          data={items.length > 0 ? items : [{ option: "Loading..." }]}
          backgroundColors={["#111", "#22c55e", "#1e1e1e", "#16a34a", "#0f0f0f", "#15803d"]}
          textColors={["#fff"]}
          outerBorderColor="#22c55e"
          outerBorderWidth={6}
          radiusLineColor="#22c55e"
          radiusLineWidth={2}
          pointerProps={{ style: { display: "none" } }}
          onStopSpinning={handleStopSpinning}
        />

        {/* Custom pointer */}
        <div className="custom-pointer"></div>

        {/* Center logo */}
        <div className="center-logo">
          <img src={logo} alt="logo" />
        </div>
      </div>

      {/* Spin Button */}
      <button className="spin-button" onClick={handleSpin} disabled={mustSpin}>
        {mustSpin ? "جاري الدوران..." : "لف الآن"}
      </button>

      {message && <div className="error" style={{ marginTop: 10 }}>{message}</div>}

      {/* Popup */}
      {selectedPrize && (
        <div className="popup">
          <div className="popup-box">
            <h3>🎉 مبروك!</h3>
            <p>فزت بـ: {selectedPrize}</p>
            <button className="close-btn" onClick={() => setSelectedPrize(null)}>
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
     