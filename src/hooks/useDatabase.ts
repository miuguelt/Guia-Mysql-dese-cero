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

    // El magic word mismatch a veces es porque devuelve index.html.
    // En Vite, el archivo de public/ debe pedirse con barra inicial
    // y para asegurarnos que no sirva otra cosa añadimos el query string.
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
        setError(`Error initializing the database engine: ${err.message || 'Unknown error'}. Make sure sql-wasm.wasm is loaded.`);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const execQuery = useCallback((query: string): QueryResults[] | null => {
    if (!db) {
      setError("Database is not ready");
      return null;
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return results;
    } catch (err: any) {
      setError(err.message);
      return null;
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables
      const results = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (results && results.length > 0) {
        const tables = results[0].values.map((row) => row[0] as string);
        tables.forEach((table) => {
          db.run(`DROP TABLE IF EXISTS "${table}";`);
        });
      }

      // Find all user views
      const viewsResults = db.exec("SELECT name FROM sqlite_master WHERE type='view';");
      if (viewsResults && viewsResults.length > 0) {
        const views = viewsResults[0].values.map((row) => row[0] as string);
        views.forEach((view) => {
          db.run(`DROP VIEW IF EXISTS "${view}";`);
        });
      }

      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Reset Error: ${err.message}`);
      } else {
        setError(`Reset Error: Unknown error`);
      }
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    if (!seedSql.trim()) return; // Skip empty seeds
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Seed Error: ${err.message}`);
      } else {
        setError(`Seed Error: Unknown error`);
      }
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
