import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import { useStore } from '../store/useStore';
import type { QueryResults } from '../types';

export function useDatabase() {
  const dbInstance = useStore((state) => state.dbInstance);
  const setDbInstance = useStore((state) => state.setDbInstance);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (dbInstance) {
      setIsReady(true);
      return;
    }

    initSqlJs({
      locateFile: () => `/sql-wasm.wasm`
    }).then(SQL => {
      if (isMounted) {
        setDbInstance(new SQL.Database());
        setIsReady(true);
      }
    }).catch((err: unknown) => {
      if (isMounted) {
        console.error("Error initializing sql.js:", err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errorMessage}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [dbInstance, setDbInstance]);

  const isSafeQuery = (query: string) => {
    // Basic check to strip comments
    const strippedQuery = query.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    // In free explorer mode, we allow most things, but we might want to restrict certain pragmas etc. if needed later.
    return strippedQuery.length > 0;
  };

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!dbInstance) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = dbInstance.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown query error';
      return { results: null, error: errorMessage };
    }
  }, [dbInstance]);

  const resetDb = useCallback(() => {
    if (!dbInstance) return;
    try {
      // Get all user tables
      const res = dbInstance.exec("SELECT name FROM sqlite_master WHERE type='table'");
      if (res.length > 0) {
        const tables = res[0].values;
        tables.forEach(table => {
          const tableName = table[0];
          if (tableName && tableName !== 'sqlite_sequence') {
            dbInstance.run(`DROP TABLE IF EXISTS "${tableName}"`);
          }
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting database:", err);
    }
  }, [dbInstance]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!dbInstance) return;
    try {
      resetDb();
      if (seedSql.trim().length > 0) {
        dbInstance.run(seedSql);
      }
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown seed error';
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [dbInstance, resetDb]);

  return { isReady, error, execQuery, loadSeed, isSafeQuery, resetDb };
}
