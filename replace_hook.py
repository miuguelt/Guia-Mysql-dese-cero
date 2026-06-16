with open('src/hooks/useDatabase.ts', 'r') as f:
    content = f.read()

new_content = """import { useState, useEffect, useCallback } from 'react';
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

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return { results: null, error: msg };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const getTablesQuery = "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';";
      const results = db.exec(getTablesQuery);
      if (results.length > 0 && results[0].values.length > 0) {
        for (const [name, type] of results[0].values) {
          db.run(`DROP ${String(type).toUpperCase()} "${name}"`);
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
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${msg}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed };
}
"""

with open('src/hooks/useDatabase.ts', 'w') as f:
    f.write(new_content)
