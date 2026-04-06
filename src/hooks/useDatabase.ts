import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { QueryResults } from '../types';
import { useStore } from '../store/useStore';

export function useDatabase() {
  const db = useStore((state) => state.db);
  const setDb = useStore((state) => state.setDb);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
  }, [db, setDb]);

  const execQuery = useCallback((query: string): QueryResults[] | null => {
    if (!db) {
      setError("Database is not ready");
      return null;
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return results;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error during execution');
      return null;
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const res = db.exec("SELECT name, type FROM sqlite_master WHERE type='table' OR type='view';");
      if (res.length > 0 && res[0].values) {
        res[0].values.forEach((row) => {
          const name = row[0] as string;
          const type = row[1] as string;
          // No borrar las tablas del sistema
          if (!name.startsWith('sqlite_')) {
            db.run(`DROP ${type.toUpperCase()} "${name}";`);
          }
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting database:", err);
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
    } catch (err: unknown) {
      setError(`Seed Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
