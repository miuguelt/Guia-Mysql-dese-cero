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
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return results;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
      return null;
    }
  }, [db]);


  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and views
      const results = db.exec(`
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';
      `);

      if (results.length > 0 && results[0].values.length > 0) {
        results[0].values.forEach(row => {
          const name = row[0];
          const type = row[1];
          db.exec(`DROP ${type === 'view' ? 'VIEW' : 'TABLE'} IF EXISTS "${name}";`);
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting DB", err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      if (!seedSql) return;

      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      setError(`Seed Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
