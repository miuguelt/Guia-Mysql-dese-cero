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
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`Error initializing the database engine: ${errorMessage}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const result = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';");
      if (result.length > 0 && result[0].values) {
        const dropStatements = result[0].values.map(row => {
          const name = row[0] as string;
          const type = row[1] as string;
          return `DROP ${type.toUpperCase()} "${name}";`;
        }).join('\n');

        if (dropStatements) {
          db.exec(dropStatements);
        }
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error(`Error resetting database: ${errorMessage}`);
    }
  }, [db]);

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }

    // Check if query is safe (this uses the same logic from validation.ts for simplicity)
    const isSafeQuery = (q: string) => {
      const stripped = q.replace(/--.*$|\/\*[\s\S]*?\*\//gm, '').trim();
      const firstWord = stripped.replace(/^\(/, '').split(/\s+/)[0]?.toUpperCase();
      const allowed = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'DROP', 'ALTER', 'PRAGMA', 'BEGIN', 'COMMIT', 'ROLLBACK', 'WITH', 'EXPLAIN', 'REPLACE'];
      return allowed.includes(firstWord);
    };

    if (!isSafeQuery(query)) {
       // Allow empty queries to just clear the results, no error
       if (query.replace(/--.*$|\/\*[\s\S]*?\*\//gm, '').trim() === '') {
           return { results: null, error: null };
       }
    }

    try {
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      return { results: null, error: errorMessage };
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Seed Error: ${errorMessage}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
