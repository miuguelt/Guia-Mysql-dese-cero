import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import { useStore } from '../store/useStore';
import type { QueryResults } from '../types';

export function useDatabase() {
  const db = useStore((state) => state.db);
  const setDb = useStore((state) => state.setDb);

  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<number>(Date.now());

  useEffect(() => {
    let isMounted = true;

    if (db) {
        setIsReady(true);
        return;
    }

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
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errorMessage}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [db, setDb]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as unknown as QueryResults[];
      setLastRun(Date.now());
      return { results, error: null };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown execution error';
      return { results: null, error: errorMessage };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tables.length > 0) {
        tables[0].values.forEach(row => {
          if (row[0]) db.run(`DROP TABLE IF EXISTS "${row[0]}";`);
        });
      }

      const views = db.exec("SELECT name FROM sqlite_master WHERE type='view';");
      if (views.length > 0) {
        views[0].values.forEach(row => {
          if (row[0]) db.run(`DROP VIEW IF EXISTS "${row[0]}";`);
        });
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown reset error';
      console.error("Reset DB Error:", errorMessage);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      if (seedSql) {
        db.run(seedSql);
      }
      setError(null);
      setLastRun(Date.now());
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown seed error';
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [db, resetDb]);

  const isSafeQuery = useCallback((query: string) => {
     const strippedQuery = query.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim().toUpperCase();
     return strippedQuery.length > 0;
  }, []);


  return { isReady, error, execQuery, loadSeed, resetDb, lastRun, isSafeQuery };
}
