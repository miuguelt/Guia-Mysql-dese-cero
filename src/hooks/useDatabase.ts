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
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${msg}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all tables and views
      const res = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");
      if (res.length > 0) {
        const items = res[0].values;
        items.forEach(item => {
          const name = item[0] as string;
          const type = item[1] as string;
          if (type === 'table') {
            db.run(`DROP TABLE "${name}";`);
          } else if (type === 'view') {
            db.run(`DROP VIEW "${name}";`);
          }
        });
      }
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(`Reset Error: ${msg}`);
    }
  }, [db]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return { results: null, error: msg };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    resetDb();
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(`Seed Error: ${msg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
