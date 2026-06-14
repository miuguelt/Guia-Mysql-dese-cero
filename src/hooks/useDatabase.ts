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
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errMsg}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (res.length > 0) {
        const tables = res[0].values.map(row => row[0] as string);
        for (const table of tables) {
          db.run(`DROP TABLE IF EXISTS "${table}";`);
        }
      }
      // Find all user views
      const viewsRes = db.exec("SELECT name FROM sqlite_master WHERE type='view';");
      if (viewsRes.length > 0) {
        const views = viewsRes[0].values.map(row => row[0] as string);
        for (const view of views) {
          db.run(`DROP VIEW IF EXISTS "${view}";`);
        }
      }
    } catch (err: unknown) {
      console.error("Error resetting database:", err);
    }
  }, [db]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as unknown as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      return { results: null, error: err instanceof Error ? err.message : 'Unknown query error' };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      setError(`Seed Error: ${err instanceof Error ? err.message : 'Unknown seed error'}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
