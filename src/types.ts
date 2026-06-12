export interface QueryResults {
  columns: string[];
  values: (number | string | Uint8Array | null)[][];
}
