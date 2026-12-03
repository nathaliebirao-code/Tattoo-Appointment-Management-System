import { useState } from "react";
import { DESIGNS } from "../data/designs";

export default function DesignGallery({
  onSelectDesign,
  styles = [],
  styleLoadError,
}) {
  const [activeCategory, setActiveCategory] = useState("All designs");
  const [searchTerm, setSearchTerm] = useState("");
  const categories = ["All designs", ...styles];

  const filteredDesigns = DESIGNS.filter((d) => {
    const matchesCat =
      activeCategory === "All designs" || d.design_type === activeCategory;
    const matchesSearch =
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.artist_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section className="gallery-section">
      <div className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow">EXPRESSION BY YOUR OWN DESIGN</span>
          <h1 className="serif-heading">
            A little ink.
            <br />A lot of you.
          </h1>
          <p className="muted-copy">
            Discover original designs, meet the artists behind them, and make your
            next tattoo a story worth telling.
          </p>
          <button
            type="button"
            className="btn-gold"
            onClick={() => onSelectDesign(null)}
          >
            Find your next tattoo →
          </button>
        </div>

        <div className="hero-media">
        <img src="/images/homepage.jpg" alt="Tattoo artist working in studio" />
        </div>
      </div>

      <div className="gallery-controls">
        <h2 className="serif-subheading">Find your forever piece.</h2>
        {styleLoadError && (
          <p className="error-banner" role="status">
            {styleLoadError}
          </p>
        )}

        <div className="filter-bar">
          <div className="pill-group">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search designs or artists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="design-grid">
        {filteredDesigns.map((design) => (
          <div key={design.design_id} className="design-card">
            <img src={design.image_url} alt={design.title} />
            <div className="design-card-body">
              <h3 className="serif-card-title">{design.title}</h3>
              <p className="design-meta">
                {design.design_type} • by {design.artist_name}
              </p>
              <div className="design-card-footer">
                <span className="price-tag">From ₱{design.price.toLocaleString()}</span>
                <button
                  type="button"
                  className="link-gold"
                  onClick={() => onSelectDesign(design)}
                >
                  Book design →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}