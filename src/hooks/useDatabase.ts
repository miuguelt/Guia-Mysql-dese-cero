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

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables
      const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesRes.length > 0 && tablesRes[0].values.length > 0) {
        for (const row of tablesRes[0].values) {
          const tableName = row[0] as string;
          db.run(`DROP TABLE IF EXISTS "${tableName}";`);
        }
      }

      // Find all user views
      const viewsRes = db.exec("SELECT name FROM sqlite_master WHERE type='view';");
      if (viewsRes.length > 0 && viewsRes[0].values.length > 0) {
        for (const row of viewsRes[0].values) {
          const viewName = row[0] as string;
          db.run(`DROP VIEW IF EXISTS "${viewName}";`);
        }
      }
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(`Reset Error: ${errMsg}`);
    }
  }, [db]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      const msg = "Database is not ready";
      setError(msg);
      return { results: null, error: msg };
    }
    try {
      const results = db.exec(query) as QueryResults[];
      setError(null);
      return { results, error: null };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(errMsg);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${errMsg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
