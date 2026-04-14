const SearchFilter = ({ filters, setFilters, meta, resultCount }) => {
  const setField = (field, value) =>
    setFilters((current) => ({
      ...current,
      [field]: value
    }));

  const clearFilters = () =>
    setFilters({
      search: "",
      category: "All",
      brand: "All",
      sort: "latest",
      minPrice: "",
      maxPrice: ""
    });

  return (
    <section className="card-surface p-5">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="pill">Catalog controls</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-950">Search and filter</h2>
          </div>
          <div className="text-sm text-ink-700">{resultCount} products visible</div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input
            value={filters.search}
            onChange={(event) => setField("search", event.target.value)}
            placeholder="Search brand, product, style"
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3 xl:col-span-2"
          />
          <select
            value={filters.category}
            onChange={(event) => setField("category", event.target.value)}
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3"
          >
            {meta.categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <select
            value={filters.brand}
            onChange={(event) => setField("brand", event.target.value)}
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3"
          >
            {meta.brands.map((brand) => (
              <option key={brand}>{brand}</option>
            ))}
          </select>
          <input
            type="number"
            value={filters.minPrice}
            onChange={(event) => setField("minPrice", event.target.value)}
            placeholder="Min price"
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(event) => setField("maxPrice", event.target.value)}
            placeholder="Max price"
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <select
            value={filters.sort}
            onChange={(event) => setField("sort", event.target.value)}
            className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3"
          >
            <option value="latest">Newest first</option>
            <option value="popular">Most popular</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price low to high</option>
            <option value="price_desc">Price high to low</option>
          </select>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full border border-black/10 px-4 py-3 text-sm font-semibold"
          >
            Reset filters
          </button>
        </div>
      </div>
    </section>
  );
};

export default SearchFilter;
