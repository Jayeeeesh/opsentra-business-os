import { Menu } from "lucide-react";
import useAuth from "../../hooks/useAuth";

function Header({ onMenuClick, menuButtonRef, isSidebarOpen }) {
  const { user, logout } = useAuth();
  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          aria-label="Open navigation menu"
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <div>
          <p className="text-sm font-semibold text-slate-900">
            Business Operations
          </p>
          <p className="text-xs text-slate-500">
            Manage your work from one place
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
          {userInitial}
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
