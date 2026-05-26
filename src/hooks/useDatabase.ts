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
      // Find all tables and views created by the user (excluding sqlite internal ones)
      const res = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");
      if (res.length > 0) {
        const objects = res[0].values;
        for (const [name, type] of objects) {
          db.run(`DROP ${type} IF EXISTS "${name}";`);
        }
      }
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error during reset';
      setError(`Reset Error: ${errMsg}`);
    }
  }, [db]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      const errMsg = "Database is not ready";
      setError(errMsg);
      return { results: null, error: errMsg };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error during execution';
      setError(errMsg);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb(); // Clear existing data before seeding
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error during seed';
      setError(`Seed Error: ${errMsg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb, db };
}
