const About = () => (
  <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_0.9fr]">
    <section className="card-surface p-8"><p className="pill">About the project</p><h1 className="mt-4 font-display text-4xl font-semibold text-ink-950">A full stack fashion marketplace built to look portfolio ready.</h1><p className="mt-5 text-base leading-7 text-ink-700">MenStyle Store combines product discovery, wishlist retention, payment-ready checkout, order management and an admin panel in one coherent app.</p><div className="mt-8 grid gap-4 md:grid-cols-2">{["React + Vite frontend with Tailwind 4 styling", "Express + MongoDB backend with auth roles", "Razorpay and Stripe integration hooks", "Meesho-inspired high-density shopping UI"].map((point) => <div key={point} className="rounded-[24px] bg-surface-100 p-4 text-sm font-semibold text-ink-950">{point}</div>)}</div></section>
    <section className="card-surface bg-ink-950 p-8 text-white"><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Portfolio angle</p><h2 className="mt-4 font-display text-3xl font-semibold">This project demonstrates full funnel product thinking.</h2><p className="mt-4 text-sm leading-6 text-white/80">The stack now touches catalog design, retention loops, admin workflows, payments and order lifecycle management.</p></section>
  </div>
);

export default About;
