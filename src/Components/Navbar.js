import React from "react";
import { Link } from "react-router-dom";
import { MdHelpOutline, MdHome } from "react-icons/md";
import { FaUserCircle } from "react-icons/fa";
import "./Navbar.css";
import Logo from "../Assets/logo.jpg";


const Navbar = ({ showUserIcon = false }) => {

  return (
    <header className="navbar">
      {/* Left side: the logo */}
      <div className="navbar-logo">
        <img
          src={Logo}
          alt="Agency Logo"
        />
        <span>Agency for Online Voting</span>
      </div>
      {/* Right side: the links and profile, equally spaced */}
      <div className="navbar-right">
        <Link to="/help" className="navbar-link">
          <MdHelpOutline className="navbar-icon" size={20} />
          <span className="navbar-text">Help</span>
        </Link>
        <Link to="/welcome" className="navbar-link">
          <MdHome className="navbar-icon" size={20} />
          <span className="navbar-text">Home</span>
        </Link>
        {showUserIcon && (
          <div className="navbar-profile" aria-hidden="true">
            <FaUserCircle className="navbar-icon profile-icon" size={24} />
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;