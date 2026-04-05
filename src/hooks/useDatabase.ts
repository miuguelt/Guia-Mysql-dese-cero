import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import { useStore } from '../store/useStore';
import type { QueryResults } from '../types';

export function useDatabase() {
  const { db, setDb } = useStore();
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
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errMsg}. Make sure sql-wasm.wasm is loaded.`);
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
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown execution error';
      setError(errMsg);
      return { results: null, error: errMsg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const itemsResult = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");
      if (itemsResult.length > 0 && itemsResult[0].values) {
        itemsResult[0].values.forEach((row) => {
          const name = row[0] as string;
          const type = row[1] as string;
          if (type === 'view') {
            db.run(`DROP VIEW IF EXISTS "${name}";`);
          } else {
            db.run(`DROP TABLE IF EXISTS "${name}";`);
          }
        });
      }
    } catch (err: unknown) {
      console.error("Failed to reset database:", err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unknown seed error';
      setError(`Seed Error: ${errMsg}`);
    }
  }, [db, resetDb]);

  const isSafeQuery = (query: string): boolean => {
    // Strip comments
    const strippedQuery = query.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const q = strippedQuery.toUpperCase().trim();
    // Allow basic DML and DDL for sandbox mode
    return q.startsWith('SELECT') ||
           q.startsWith('CREATE') ||
           q.startsWith('INSERT') ||
           q.startsWith('UPDATE') ||
           q.startsWith('DELETE') ||
           q.startsWith('DROP') ||
           q.startsWith('ALTER') ||
           q.startsWith('BEGIN') ||
           q.startsWith('COMMIT') ||
           q.startsWith('ROLLBACK') ||
           q.startsWith('CREATE INDEX') ||
           q.startsWith('CREATE VIEW') ||
           q.startsWith('PRAGMA') ||
           q.startsWith('EXPLAIN');
  };

  return { isReady, error, execQuery, loadSeed, resetDb, isSafeQuery };
}
