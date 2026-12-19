
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import "./PortalLayout.css";

function PortalLayout({ role }) {
  return (
    <div className="portal-layout">
      <Sidebar role={role} />

      <main className="portal-main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default PortalLayout;
