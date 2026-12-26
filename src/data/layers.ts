/** The four layers behind one feature. The whole site is built around them, always in this order. */
export const layers = [
  { id: "screen", name: "Screen" },
  { id: "service", name: "Service" },
  { id: "data", name: "Data" },
  { id: "cloud", name: "Cloud" },
] as const;

export type LayerId = (typeof layers)[number]["id"];
