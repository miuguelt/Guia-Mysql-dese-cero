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

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, err: string | null } => {
    if (!db) {
      setError("Database is not ready");
      return { results: null, err: "Database is not ready" };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, err: null };
    } catch (err: any) {
      setError(err.message);
      return { results: null, err: err.message };
    }
  }, [db]);

  const execRawQuery = useCallback((query: string): { results: QueryResults[] | null, err: string | null } => {
    if (!db) {
      setError("Database is not ready");
      return { results: null, err: "Database is not ready" };
    }
    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return { results, err: null };
    } catch (err: any) {
      setError(err.message);
      return { results: null, err: err.message };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Close the current DB and create a new one to reset state
      // This is a simplified reset, in a real scenario we'd re-initialize SQL.js or just wipe tables
      // For sqlite in memory, we can just run queries to drop all tables, but creating a new DB might be trickier here.
      // Let's drop all tables.
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table';");
      if (res && res.length > 0) {
        res[0].values.forEach(val => {
          if (val[0] !== 'sqlite_sequence') {
            db.run(`DROP TABLE IF EXISTS ${val[0]};`);
          }
        });
      }
      setError(null);
    } catch (err: any) {
      setError(`Reset Error: ${err.message}`);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      db.run(seedSql);
      setError(null);
    } catch (err: any) {
      setError(`Seed Error: ${err.message}`);
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, execRawQuery, resetDb, loadSeed };
}
