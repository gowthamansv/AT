import { useState } from "react";
import { Check, Pipette } from "lucide-react";
import { groupById } from "../data/componentCatalogue";
import { useConfigurator } from "../store/configuratorStore";

/* Paintable zones of the 3D model */
const ZONES = [
  { id: "framePaint", label: "Frame", finish: "frameFinish", decals: "graphics" },
  { id: "forkColour", label: "Fork lowers" },
  { id: "springColour", label: "Shock spring" },
  { id: "rimColour", label: "Rims" },
  { id: "crankColour", label: "Crank arms" },
];

/* Bottom strip for colours, custom colour, paint finish and decals */
function PaintStrip() {
  const selections = useConfigurator((s) => s.selections);
  const select = useConfigurator((s) => s.select);
  const setCustomColour = useConfigurator((s) => s.setCustomColour);
  const [zoneId, setZoneId] = useState("framePaint");

  const zone = ZONES.find((z) => z.id === zoneId);
  const group = groupById[zone.id];
  const sel = selections[zone.id];
  const custom = sel?.optionId === "custom" ? sel.custom : "#e10600";

  return (
    <div className="th-strip is-open th-paint" role="region" aria-label="Paint and finish">
      <div className="th-strip-head">
        <span className="th-strip-label">PAINTABLE ZONE</span>
        <div className="th-tabs" role="tablist">
          {ZONES.map((z) => (
            <button key={z.id} type="button" role="tab" aria-selected={z.id === zoneId} className={z.id === zoneId ? "is-active" : ""} onClick={() => setZoneId(z.id)}>
              {z.label}
            </button>
          ))}
        </div>
      </div>

      <div className="th-paint-body">
        <div className="th-paint-block">
          <span className="th-strip-label">COLOUR · {sel?.optionId === "custom" ? custom.toUpperCase() : group.swatches.find((s) => s.id === sel?.optionId)?.name}</span>
          <div className="th-swatches">
            {group.swatches.map((s) => (
              <button key={s.id} type="button" className={`th-swatch ${sel?.optionId === s.id ? "is-active" : ""}`} style={{ background: s.hex }} onClick={() => select(zone.id, s.id)} aria-label={s.name} title={s.name}>
                {sel?.optionId === s.id && <Check size={13} />}
              </button>
            ))}
            <label className={`th-swatch th-swatch--custom ${sel?.optionId === "custom" ? "is-active" : ""}`} title="Custom colour" style={sel?.optionId === "custom" ? { background: custom } : undefined}>
              <Pipette size={14} />
              <input type="color" value={custom} onChange={(e) => setCustomColour(zone.id, e.target.value)} aria-label="Custom colour" />
            </label>
          </div>
        </div>

        {zone.finish && (
          <div className="th-paint-block">
            <span className="th-strip-label">FINISH</span>
            <div className="th-chips">
              {groupById[zone.finish].options.map((f) => (
                <button key={f.id} type="button" className={selections[zone.finish]?.optionId === f.id ? "is-active" : ""} onClick={() => select(zone.finish, f.id)}>
                  {f.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {zone.decals && (
          <div className="th-paint-block">
            <span className="th-strip-label">DECALS</span>
            <div className="th-chips">
              {groupById[zone.decals].options.map((d) => (
                <button key={d.id} type="button" className={selections[zone.decals]?.optionId === d.id ? "is-active" : ""} onClick={() => select(zone.decals, d.id)}>
                  {d.model}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaintStrip;
