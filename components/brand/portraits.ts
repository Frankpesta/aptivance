/** The drawings in public/art, one for each course. `ground` shows while the picture loads. */
export const PORTRAITS = {
  lead: { ground: "bg-blush" },
  ea: { ground: "bg-petal" },
  crm: { ground: "bg-lagoon" },
  pm: { ground: "bg-marigold" },
  cust: { ground: "bg-mist" },
  prompt: { ground: "bg-berry" },
} as const;

export type PortraitKey = keyof typeof PORTRAITS;

export const PORTRAIT_KEYS = Object.keys(PORTRAITS) as PortraitKey[];
