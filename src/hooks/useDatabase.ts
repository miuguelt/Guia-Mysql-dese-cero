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
    }).catch(err => {
      if (isMounted) {
        console.error("Error initializing sql.js:", err);
        setError(`Error initializing the database engine: ${err.message || 'Unknown error'}. Make sure sql-wasm.wasm is loaded.`);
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
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(errMsg);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and views
      const res = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");
      if (res.length > 0 && res[0].values) {
        for (const row of res[0].values) {
          const name = row[0] as string;
          const type = row[1] as string;
          if (type === 'table') {
            db.run(`DROP TABLE IF EXISTS "${name}";`);
          } else if (type === 'view') {
            db.run(`DROP VIEW IF EXISTS "${name}";`);
          }
        }
      }
    } catch (err: unknown) {
      console.error("Error resetting database:", err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      setError(`Seed Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
