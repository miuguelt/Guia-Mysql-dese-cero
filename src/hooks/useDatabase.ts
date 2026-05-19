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
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errorMessage}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null; error: string | null } => {
    if (!db) {
      setError("Database is not ready");
      return { results: null, error: "Database is not ready" };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      return { results: null, error: errorMessage };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and views
      const res = db.exec(`
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';
      `);

      if (res && res.length > 0) {
        const objects = res[0].values;
        // Drop them
        for (const obj of objects) {
          const name = obj[0] as string;
          const type = obj[1] as string;
          db.run(`DROP ${type.toUpperCase()} "${name}";`);
        }
      }
      setError(null);
    } catch (err: unknown) {
       const errorMessage = err instanceof Error ? err.message : 'Unknown error';
       console.error("Error reseting DB:", errorMessage);
       setError(`Reset DB Error: ${errorMessage}`);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
