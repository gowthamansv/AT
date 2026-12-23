import { useMemo } from "react";
import { ChevronLeft, ChevronRight, Palette, TriangleAlert } from "lucide-react";
import { BASE_BUILD, componentCatalogue, categoryById } from "../data/componentCatalogue";
import { useConfigurator } from "../store/configuratorStore";
import { evaluateCompatibility, previewCompatibility } from "../utils/compatibility";
import { CATEGORY_ICONS } from "./icons";
import ProductCard from "./ProductCard";

const productGroups = (cat) => cat.groups.filter((g) => g.type === "product");

/* Bottom strip: categories → sub-component tabs → brands → product cards (3DTuning-style) */
function PartsStrip({ base }) {
  const activeCategory = useConfigurator((s) => s.activeCategory);
  const activeGroup = useConfigurator((s) => s.activeGroup);
  const brandFilter = useConfigurator((s) => s.brandFilter);
  const selections = useConfigurator((s) => s.selections);
  const openCategory = useConfigurator((s) => s.openCategory);
  const closeCategory = useConfigurator((s) => s.closeCategory);
  const setActiveGroup = useConfigurator((s) => s.setActiveGroup);
  const setBrandFilter = useConfigurator((s) => s.setBrandFilter);
  const select = useConfigurator((s) => s.select);
  const openSpec = useConfigurator((s) => s.openSpec);
  const openPanel = useConfigurator((s) => s.openPanel);

  const compat = useMemo(() => evaluateCompatibility(selections), [selections]);
  const badGroups = new Set(compat.incompatible.flatMap((r) => r.rule.groups));

  /* ---------- level 1: category tiles ---------- */
  if (!activeCategory) {
    return (
      <div className="th-strip" role="region" aria-label="Component categories">
        <div className="th-strip-scroll">
          {componentCatalogue.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon];
            const changed = c.groups.filter((g) => JSON.stringify(selections[g.id]) !== JSON.stringify(BASE_BUILD[g.id])).length;
            const warn = c.groups.some((g) => badGroups.has(g.id));
            return (
              <button key={c.id} type="button" className="th-tile" onClick={() => openCategory(c.id)}>
                <Icon size={26} strokeWidth={1.3} />
                <span>{c.name}</span>
                {changed > 0 && <em className="th-tile-count">{changed}</em>}
                {warn && <TriangleAlert className="th-tile-warn" size={13} />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------- level 2: one category ---------- */
  const idx = componentCatalogue.findIndex((c) => c.id === activeCategory);
  const cat = categoryById[activeCategory];
  const groups = productGroups(cat);
  const group = groups.find((g) => g.id === activeGroup) || groups[0];
  const brands = [...new Set(group.options.map((o) => o.brand).filter((b) => b !== "—"))];
  const options = group.options.filter((o) => brandFilter === "all" || o.brand === brandFilter || o.brand === "—");
  const step = (d) => {
    const next = componentCatalogue[(idx + d + componentCatalogue.length) % componentCatalogue.length];
    openCategory(next.id);
  };
  const hasPaint = cat.groups.some((g) => g.type === "colour" || g.type === "finish");

  return (
    <div className="th-strip is-open" role="region" aria-label={`${cat.name} components`}>
      <div className="th-strip-head">
        <div className="th-strip-nav">
          <button type="button" onClick={() => step(-1)} aria-label="Previous category"><ChevronLeft size={16} /></button>
          <strong>{cat.name}</strong>
          <button type="button" onClick={() => step(1)} aria-label="Next category"><ChevronRight size={16} /></button>
        </div>
        <button type="button" className="th-link" onClick={closeCategory}>← ALL CATEGORIES</button>

        {groups.length > 1 && (
          <div className="th-tabs" role="tablist">
            {groups.map((g) => (
              <button key={g.id} type="button" role="tab" aria-selected={g.id === group.id} className={g.id === group.id ? "is-active" : ""} onClick={() => setActiveGroup(g.id)}>
                {g.label}
                {badGroups.has(g.id) && <TriangleAlert size={11} />}
              </button>
            ))}
          </div>
        )}

        {hasPaint && (
          <button type="button" className="th-chip th-chip--ghost" onClick={() => openPanel("paint")}>
            <Palette size={13} /> Colours
          </button>
        )}
      </div>

      {brands.length > 1 && (
        <div className="th-brands" role="group" aria-label="Filter by brand">
          <button type="button" className={brandFilter === "all" ? "is-active" : ""} onClick={() => setBrandFilter("all")}>ALL BRANDS</button>
          {brands.map((b) => (
            <button key={b} type="button" className={brandFilter === b ? "is-active" : ""} onClick={() => setBrandFilter(b)}>
              {b.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      <div className="th-strip-scroll th-cards" key={group.id}>
        {options.map((o) => (
          <ProductCard
            key={o.id}
            base={base}
            option={o}
            selected={selections[group.id]?.optionId === o.id}
            compat={previewCompatibility(group.id, o.id, selections)}
            onSelect={() => select(group.id, o.id)}
            onInfo={() => openSpec(group.id, o.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default PartsStrip;
