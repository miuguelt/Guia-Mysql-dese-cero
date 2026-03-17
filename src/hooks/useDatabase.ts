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

  const execQuery = useCallback((query: string): QueryResults[] | null => {
    if (!db) {
      setError("Database is not ready");
      return null;
    }
    try {
      const results = db.exec(query) as QueryResults[];
      return results;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      return null;
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const results = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (results.length > 0 && results[0].values) {
        for (const row of results[0].values) {
          db.run(`DROP TABLE IF EXISTS ${row[0]};`);
        }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error("Error resetting db:", errorMessage);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
