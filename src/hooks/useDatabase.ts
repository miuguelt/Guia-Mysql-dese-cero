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
        setError(`Error initializing the database engine: ${(err instanceof Error ? err.message : String(err)) || 'Unknown error'}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      setError("Database is not ready");
      return { results: null, error: "Database is not ready" };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errMsg = (err instanceof Error ? err.message : String(err));
      setError(errMsg);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesRes && tablesRes.length > 0 && tablesRes[0].values) {
        const tables = tablesRes[0].values.map(v => String(v[0]));
        for (const table of tables) {
          db.exec(`DROP TABLE IF EXISTS "${table}";`);
        }
      }

      const viewsRes = db.exec("SELECT name FROM sqlite_master WHERE type='view' AND name NOT LIKE 'sqlite_%';");
      if (viewsRes && viewsRes.length > 0 && viewsRes[0].values) {
        const views = viewsRes[0].values.map(v => String(v[0]));
        for (const view of views) {
          db.exec(`DROP VIEW IF EXISTS "${view}";`);
        }
      }

      setError(null);
    } catch (err: unknown) {
      setError(`Reset Error: ${(err instanceof Error ? err.message : String(err))}`);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    resetDb();
    if (!seedSql) return;

    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      setError(`Seed Error: ${(err instanceof Error ? err.message : String(err))}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
