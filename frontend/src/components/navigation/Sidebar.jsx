import { NavLink } from "react-router";
import { LayoutDashboard, FolderKanban, X } from "lucide-react";
import { useEffect, useRef } from "react";

const getNavLinkClass = ({ isActive }) => {
  const baseClasses =
    "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors";

  return `${baseClasses} ${
    isActive ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-200"
  }`;
};

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
];

function Sidebar({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (event) => {
    if (!isOpen) {
      return;
    }

    // Close mobile navigation when Escape is pressed.
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusableElements =
      event.currentTarget.querySelectorAll("button, a[href]");

    const firstElement = focusableElements[0];

    const lastElement = focusableElements[focusableElements.length - 1];

    // Wrap forward keyboard navigation to the first element.
    if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }

    // Wrap backward keyboard navigation to the last element.
    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    }
  };
  return (
    <div
      role={isOpen ? "dialog" : undefined}
      aria-modal={isOpen ? true : undefined}
      aria-label={isOpen ? "Navigation menu" : undefined}
      id="app-sidebar"
      onKeyDown={handleKeyDown}
      className={`fixed inset-y-0 left-0 z-50 min-h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-4 transition-transform duration-200 lg:static lg:visible lg:translate-x-0 ${
        isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      }`}
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Opsentra</h2>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="flex flex-col gap-2" aria-label="Main navigation">
        {navigationItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onClose}
            className={getNavLinkClass}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Sidebar;
