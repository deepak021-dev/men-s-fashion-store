const Contact = () => (
  <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_0.95fr]">
    <section className="card-surface p-8"><p className="pill">Support</p><h1 className="mt-4 font-display text-4xl font-semibold text-ink-950">Need help with orders, payments or admin setup?</h1><div className="mt-6 space-y-4 text-sm leading-6 text-ink-700"><p>Email: support@menstyle.store</p><p>Phone: +91 90000 00000</p><p>Warehouse: Sector 21, Gurugram</p></div></section>
    <section className="card-surface bg-brand-50 p-8"><h2 className="font-display text-3xl font-semibold text-ink-950">Merchant helpdesk</h2><p className="mt-4 text-sm leading-6 text-ink-700">Reach out if you want to configure Razorpay or Stripe keys, seed products, or bootstrap the first admin account.</p></section>
  </div>
);

export default Contact;
