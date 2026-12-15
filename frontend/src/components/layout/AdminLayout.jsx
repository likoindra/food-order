import { useState } from "react";
import { Outlet } from "react-router-dom";

import "../../styles/admin/admin-layout.css";
import AdminHeader from "../admin/AdminHeader";
import AdminSidebar from "../admin/AdminSidebar";

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="admin-layout">
      <AdminSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="admin-main">
        <AdminHeader onMenuClick={() => setIsSidebarOpen((prev) => !prev)} />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
