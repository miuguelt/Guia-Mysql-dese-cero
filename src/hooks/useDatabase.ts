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
    }).catch(err => {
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

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const res = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view');");
      if (res.length > 0) {
        const items = res[0].values;
        for (const item of items) {
          const name = item[0] as string;
          const type = item[1] as string;
          if (name && !name.startsWith('sqlite_')) {
             if (type === 'view') {
                db.run(`DROP VIEW IF EXISTS "${name}";`);
             } else {
                db.run(`DROP TABLE IF EXISTS "${name}";`);
             }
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
      if (seedSql.trim()) {
        db.run(seedSql);
      }
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${errMsg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
