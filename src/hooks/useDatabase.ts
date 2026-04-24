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
      // Find all user tables
      const tablesResult = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (tablesResult.length > 0) {
        const tables = tablesResult[0].values.map(row => row[0] as string);
        tables.forEach(table => {
          db.run(`DROP TABLE IF EXISTS "${table}";`);
        });
      }
      // Find all user views
      const viewsResult = db.exec("SELECT name FROM sqlite_master WHERE type='view' AND name NOT LIKE 'sqlite_%';");
      if (viewsResult.length > 0) {
        const views = viewsResult[0].values.map(row => row[0] as string);
        views.forEach(view => {
          db.run(`DROP VIEW IF EXISTS "${view}";`);
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting DB:", err);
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
      const errMsg = err instanceof Error ? err.message : 'Unknown query error';
      return { results: null, error: errMsg };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      if (seedSql.trim() !== '') {
        db.run(seedSql);
      }
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown seed error';
      setError(`Seed Error: ${errMsg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
