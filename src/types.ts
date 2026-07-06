export type SqlValue = number | string | Uint8Array | null;

export interface QueryResults {
  columns: string[];
  values: SqlValue[][];
}
