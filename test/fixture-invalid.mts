// Must fail the type check: with `noUncheckedIndexedAccess` an element of an
// array can be `undefined`. This proves the strict options are still in effect,
// not only that the config can be read.
const list: number[] = [1, 2, 3];

export const value: number = list[0];
