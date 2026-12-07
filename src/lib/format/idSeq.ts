// Unique ids for SVG gradients and clip paths: one counter for the whole build, so two cups on a page never share an id.
let n = 0;
export const nextId = (prefix = 'c'): string => prefix + ++n;
