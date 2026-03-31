import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';

export function isSafeQuery(query: string): boolean {
  // Strip block and line comments to safely evaluate query keywords
  const cleanQuery = query
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--.*$/gm, '')
    .toLowerCase();

  // Since we use in-memory sqlite for practice, and the sandbox allows creation,
  // we actually want to allow DML/DDL. We mainly check if it's empty.
  return cleanQuery.trim().length > 0;
}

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

  const execQuery = useCallback((query: string): { results: QueryResults[] | null, error: string | null } => {
    if (!db) {
      return { results: null, error: "Database is not ready" };
    }
    try {
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      if (err instanceof Error) {
        return { results: null, error: err.message };
      }
      return { results: null, error: String(err) };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and drop them to reset state
      const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      if (tables.length > 0 && tables[0].values) {
        tables[0].values.forEach(row => {
          const tableName = row[0] as string;
          db.exec(`DROP TABLE IF EXISTS "${tableName}"`);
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
      if (seedSql.trim()) {
        db.run(seedSql);
      }
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Seed Error: ${err.message}`);
      } else {
        setError(`Seed Error: ${String(err)}`);
      }
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed };
}
