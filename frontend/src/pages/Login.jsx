import { useState } from "react";

const Login = ({ user, onAuth, onLogout }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await onAuth(form, mode);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <div className="card-surface max-w-2xl p-8"><p className="pill">Account live</p><h1 className="mt-4 font-display text-3xl font-semibold text-ink-950">Welcome back, {user.name}</h1><p className="mt-3 text-sm leading-6 text-ink-700">Your session is active as a {user.role}. Wishlist and order history are connected to this account.</p><button type="button" onClick={onLogout} className="mt-6 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Logout</button></div>;
  }

  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="card-surface bg-ink-950 p-8 text-white"><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Account benefits</p><h1 className="mt-4 font-display text-4xl font-semibold">Sign in to save wishlist, place orders and unlock admin access.</h1><div className="mt-8 space-y-4 text-sm leading-6 text-white/80"><p>Wishlist sync across devices</p><p>Order tracking with payment confirmation</p><p>Admin role support for product and order management</p></div></section>
      <section className="card-surface p-6 sm:p-8"><div className="flex flex-wrap gap-3"><button type="button" onClick={() => setMode("login")} className={`rounded-full px-5 py-2 text-sm font-semibold ${mode === "login" ? "bg-ink-950 text-white" : "border border-black/10"}`}>Login</button><button type="button" onClick={() => setMode("signup")} className={`rounded-full px-5 py-2 text-sm font-semibold ${mode === "signup" ? "bg-ink-950 text-white" : "border border-black/10"}`}>Signup</button></div><form onSubmit={handleSubmit} className="mt-6 grid gap-4">{mode === "signup" ? <><input name="name" value={form.name} onChange={handleChange} placeholder="Full name" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required /><input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" /></> : null}<input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required /><input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required /><button type="submit" disabled={loading} className="rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">{loading ? "Please wait..." : mode === "login" ? "Login now" : "Create account"}</button></form>{message ? <p className="mt-4 text-sm font-medium text-rose-700">{message}</p> : null}</section>
    </div>
  );
};

export default Login;
