// src/Components/Footer.jsx
import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <h3>काम का हक़ (Our Voice, Our Rights)</h3>
        <p>
          A citizen-centric dashboard inspired by the MGNREGA initiative to
          ensure transparency and empowerment.
        </p>
        <div className="footer-links">
          <a href="https://nrega.nic.in/" target="_blank" rel="noopener noreferrer">
            Official MGNREGA Site
          </a>
          <a href="https://rural.gov.in/" target="_blank" rel="noopener noreferrer">
            Ministry of Rural Development
          </a>
          <a href="mailto:support@mgnrega.gov.in">Contact Support</a>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Digital India Initiative | All Rights Reserved</p>
      </div>
    </footer>
  );
}

export default Footer;

