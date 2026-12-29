/** The tabs in the header. They show one list, filtered by kind. */
export const tabs = {
  all: { url: "/", label: "All" },
  template: { url: "/templates", label: "Templates" },
  component: { url: "/components", label: "Components" },
};
export type Tab = keyof typeof tabs;

/** Up to this many tiles get one height. Uneven heights only look intended when there are plenty. */
export const few = 12;

/** Columns that fill the last row, counting the coffee card as a cell when that helps. */
export const columns = (tiles: number, most: 3 | 4) =>
  tiles < 3 ? 3 : ([most, 3].find((c) => tiles % c === 0 || (tiles + 1) % c === 0) ?? most);
