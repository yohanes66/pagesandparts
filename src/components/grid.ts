/** Up to this many tiles get one height. Uneven heights only look intended when there are plenty. */
export const few = 12;

/** Columns that fill the last row, counting the coffee card as a cell when that helps. */
export const columns = (tiles: number, most: 3 | 4) =>
  tiles < 3 ? 3 : ([most, 3].find((c) => tiles % c === 0 || (tiles + 1) % c === 0) ?? most);
