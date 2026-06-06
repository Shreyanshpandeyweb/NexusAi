import { useEffect, useState } from "react";
import { close, menu } from "../assets/Home";
import { navLinks } from "../constants/Home";
import { Link, useNavigate, useLocation } from "react-router-dom";
import profilePic from "../assets/Home/profile.png";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/features/userSlice";

const Navbar = ({ active, setActive }) => {
  const [toggle, setToggle] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const dispatch = useDispatch();
  const email = useSelector((state) => state.user.email);
  const name = useSelector((state) => state.user.name);
  const isLoggedIn = !!email;
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("name");
    localStorage.removeItem("userID");
    dispatch(logout());
    navigate("/login");
  };

  const handleNavClick = (navId) => {
    if (navId === "home") {
      navigate("/home");
    } else {
      if (location.pathname === "/local") {
        setActive(navId);
      } else {
        localStorage.setItem("active_dashboard_tab", navId);
        navigate("/local");
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`w-full flex items-center justify-between px-8 mt-0 py-2 fixed top-0 left-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? "bg-slate-900/90 border-slate-800/80 backdrop-blur-md shadow-lg"
          : "bg-slate-950/40 border-transparent backdrop-blur-sm shadow-none"
      }`}
    >
      {/* Brand */}
      <span className="text-2xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent tracking-tight">
        NexusAI
      </span>

      {/* Center Nav Links */}
      <div className="hidden sm:flex flex-1 justify-center items-center">
        <ul className="flex space-x-10">
          {navLinks.map((nav) => (
            <li
              key={nav.id}
              className={`cursor-pointer text-[16px] font-semibold transition-all duration-200 ${
                active === nav.id 
                  ? "text-teal-400 font-extrabold drop-shadow-[0_0_8px_rgba(45,212,191,0.4)]" 
                  : "text-slate-300 hover:text-white"
              }`}
              onClick={() => handleNavClick(nav.id)}
            >
              {nav.title}
            </li>
          ))}
        </ul>
      </div>

      {/* Right Section */}
      <div className="hidden sm:flex items-center space-x-4">
        {isLoggedIn ? (
          <div className="flex items-center space-x-3">
            <span className="text-sm text-slate-200 font-semibold">{name || email}</span>
            <img
              src={profilePic}
              alt="Profile"
              className="w-10 h-10 rounded-full object-cover border border-slate-700 hover:border-teal-400 transition-colors"
            />
            <button
              onClick={handleLogout}
              className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold border border-red-500/30 px-3 py-1.5 rounded-full transition-all duration-200"
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium hover:underline">
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm bg-teal-500 hover:bg-teal-600 text-slate-950 font-semibold px-4 py-1.5 rounded-full transition-all duration-300 shadow-md hover:shadow-teal-500/20"
            >
              Register
            </Link>
          </>
        )}
      </div>

      {/* Mobile Menu */}
      <div className="sm:hidden flex items-center">
        <img
          src={toggle ? close : menu}
          alt="menu"
          className="w-[28px] h-[28px] object-contain cursor-pointer filter invert"
          onClick={() => setToggle(!toggle)}
        />

        <div
          className={`${
            !toggle ? "hidden" : "flex"
          } absolute top-16 right-4 min-w-[180px] bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-2xl flex-col z-50`}
        >
          <ul className="flex flex-col space-y-4">
            {navLinks.map((nav) => (
              <li
                key={nav.id}
                className={`cursor-pointer text-[16px] font-bold ${
                  active === nav.id ? "text-teal-400 font-extrabold" : "text-slate-300 hover:text-white"
                }`}
                onClick={() => {
                  handleNavClick(nav.id);
                  setToggle(false);
                }}
              >
                {nav.title}
              </li>
            ))}
            <hr className="border-slate-800 mt-2" />
            {isLoggedIn ? (
              <>
                <li className="text-slate-200 font-bold truncate max-w-[150px]">{name || email}</li>
                {name && <li className="text-slate-400 text-xs truncate max-w-[150px]">{email}</li>}
                <li onClick={handleLogout} className="text-red-400 font-semibold cursor-pointer hover:underline mt-2">
                  Logout
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="text-slate-300 hover:text-white font-medium">Sign In</Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-semibold px-3 py-1.5 rounded-full block text-center transition"
                  >
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
