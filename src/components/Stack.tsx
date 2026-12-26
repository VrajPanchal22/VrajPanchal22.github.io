import { layers, type LayerId } from "../data/layers";

/** The four layers in small. The ones a piece of work touched are filled in. `flat` lays them side by side on every screen. */
export function Stack({ touched, flat = false }: { touched: LayerId[]; flat?: boolean }) {
  const names = layers.filter((l) => touched.includes(l.id)).map((l) => l.name.toLowerCase());
  return (
    <div>
      <p className="sr-only">Layers I worked on: {names.join(", ")}</p>
      <ul aria-hidden="true" className={`mini-stack ${flat ? "mini-flat" : ""}`}>
        {layers.map((l) => <li key={l.id} className={touched.includes(l.id) ? `layer-${l.id}` : "layer-off"}>{l.name}</li>)}
      </ul>
    </div>
  );
}
