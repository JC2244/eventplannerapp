import React from 'react';

// Show the bar at the top of the page
function Navbar({ username, onLogout }) {
  return (
    <nav className="navbar top-bar">
      <div className="container">
        <span className="navbar-brand">Event Planner</span>
        {/* Show the username and log out button when logged in */}
        {username && (
          <div className="d-flex align-items-center gap-3">
            <span>Hi {username}</span>
            <button className="btn btn-outline-secondary btn-sm" onClick={onLogout}>Log out</button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;