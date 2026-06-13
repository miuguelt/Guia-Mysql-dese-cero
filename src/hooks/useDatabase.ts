import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';

export function useDatabase() {
  const [db, setDb] = useState<Database | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    // El magic word mismatch a veces es porque devuelve index.html.
    // En Vite, el archivo de public/ debe pedirse con barra inicial
    // y para asegurarnos que no sirva otra cosa añadimos el query string.
    initSqlJs({
      locateFile: () => `/sql-wasm.wasm`
    }).then(SQL => {
      if (isMounted) {
        setDb(new SQL.Database());
        setIsReady(true);
      }
    }).catch((err: unknown) => {
      if (isMounted) {
        console.error("Error initializing sql.js:", err);
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${msg}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as unknown as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error execution';
      return { results: null, error: msg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' OR type='view';");
      if (tables.length > 0 && tables[0].values) {
        tables[0].values.forEach((row) => {
          const tableName = row[0] as string;
          // Skip internal SQLite tables
          if (!tableName.startsWith('sqlite_')) {
             db.run(`DROP TABLE IF EXISTS "${tableName}";`);
             db.run(`DROP VIEW IF EXISTS "${tableName}";`);
          }
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting DB:", err instanceof Error ? err.message : err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown seed error';
      setError(`Seed Error: ${msg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
