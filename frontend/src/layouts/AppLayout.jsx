import { useState, useEffect, useRef } from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/navigation/Sidebar";
import Header from "../components/navigation/Header";

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const wasSidebarOpenRef = useRef(false);

  // Reset mobile navigation state when entering the desktop layout
  // to prevent the sidebar from reopening when returning to mobile.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleChange = (event) => {
      if (event.matches) {
        setIsSidebarOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);

    // Clean up the listener to prevent stale subscriptions.
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Restore focus after closing the mobile sidebar.
  useEffect(() => {
    if (wasSidebarOpenRef.current && !isSidebarOpen) {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

      if (!isDesktop) {
        menuButtonRef.current?.focus();
      }
    }

    wasSidebarOpenRef.current = isSidebarOpen;
  }, [isSidebarOpen]);

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };
  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile navigation backdrop */}
      {isSidebarOpen && (
        <button
          type="button"
          tabIndex={-1}
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          aria-label="Close navigation menu"
        />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Shared application layout and routed page content */}
      <div inert={isSidebarOpen} className="flex min-w-0 flex-1 flex-col">
        <Header
          isSidebarOpen={isSidebarOpen}
          menuButtonRef={menuButtonRef}
          onMenuClick={openSidebar}
        />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export default AppLayout;
