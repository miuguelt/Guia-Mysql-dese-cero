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
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(`Error initializing the database engine: ${errorMessage}. Make sure sql-wasm.wasm is loaded.`);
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
      // Clear async error just in case, though execQuery returns error synchronously now
      setError(null);
      const results = db.exec(query) as unknown as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      return { results: null, error: errorMessage };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Obtener todas las tablas
      const tablesResult = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesResult.length > 0) {
        const tables = tablesResult[0].values.map(row => row[0] as string);
        tables.forEach(table => {
          db.run(`DROP TABLE IF EXISTS "${table}";`);
        });
      }

      // Obtener todas las vistas
      const viewsResult = db.exec("SELECT name FROM sqlite_master WHERE type='view' AND name NOT LIKE 'sqlite_%';");
      if (viewsResult.length > 0) {
        const views = viewsResult[0].values.map(row => row[0] as string);
        views.forEach(view => {
          db.run(`DROP VIEW IF EXISTS "${view}";`);
        });
      }

      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Reset Error: ${errorMessage}`);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
