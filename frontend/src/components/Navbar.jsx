import { useState } from "react";
import { NavLink } from "react-router-dom";

const navLinkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? "bg-ink-950 text-white shadow-[0_10px_30px_rgba(27,26,29,0.16)]"
      : "text-ink-700 hover:bg-white hover:text-ink-950"
  }`;

const Navbar = ({ cartCount, wishlistCount, user, backendHealthy, onLogout }) => {
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Shop" },
    { to: "/wishlist", label: `Wishlist ${wishlistCount ? `(${wishlistCount})` : ""}`.trim() },
    { to: "/cart", label: `Cart ${cartCount ? `(${cartCount})` : ""}`.trim() },
    { to: "/orders", label: "Orders" }
  ];

  if (user?.role === "admin") {
    links.push({ to: "/admin", label: "Admin" });
  }

  return (
    <header className="section-shell sticky top-0 z-40 pt-4">
      <div className="card-surface flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-sm font-black tracking-[0.18em] text-white">
            MS
          </div>
          <div>
            <NavLink to="/" className="font-display text-xl font-bold text-ink-950">
              MenStyle Store
            </NavLink>
            <div className="text-xs font-medium text-ink-700">
              Meesho-inspired marketplace UI with admin + payments
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <div
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              backendHealthy ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
            }`}
          >
            {backendHealthy ? "Backend live" : "Demo catalog fallback"}
          </div>
          {user ? (
            <>
              <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink-950">
                {user.name} · {user.role}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-black hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" className="rounded-full bg-ink-950 px-4 py-2 text-sm font-semibold text-white">
              Login
            </NavLink>
          )}
        </div>

        <button
          type="button"
          className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold lg:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
      </div>

      {open ? (
        <div className="card-surface mt-3 flex flex-col gap-3 px-4 py-4 lg:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="rounded-full border border-black/10 px-4 py-2 text-left text-sm font-semibold"
            >
              Logout
            </button>
          ) : (
            <NavLink to="/login" className={navLinkClass} onClick={() => setOpen(false)}>
              Login
            </NavLink>
          )}
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
