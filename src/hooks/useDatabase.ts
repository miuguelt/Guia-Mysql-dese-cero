import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';
import { stripComments } from '../utils/validation';

export function isSafeQuery(query: string): boolean {
  const cleanQuery = stripComments(query).trim().toUpperCase();
  if (!cleanQuery) return true; // empty query

  const allowedKeywords = [
    'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'DROP',
    'ALTER', 'PRAGMA', 'BEGIN', 'COMMIT', 'ROLLBACK', 'WITH', 'EXPLAIN', 'REPLACE'
  ];

  // Basic validation - ensure the query starts with one of the allowed keywords
  // Remove leading parenthesis in case of subquery as the first word
  const firstWord = cleanQuery.replace(/^\(/, '').split(/\s+/)[0];
  return allowedKeywords.includes(firstWord);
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
    if (!isSafeQuery(query)) {
      return { results: null, error: "Query no permitida." };
    }
    try {
      const results = db.exec(query) as QueryResults[];
      setError(null);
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
      // Find all user tables and views
      const results = db.exec(`
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%'
      `);

      if (results.length > 0 && results[0].values) {
        for (const row of results[0].values) {
          const name = row[0] as string;
          const type = row[1] as string;
          db.run(`DROP ${type.toUpperCase()} IF EXISTS "${name}";`);
        }
      }
    } catch (err: unknown) {
      console.error("Error resetting DB:", err instanceof Error ? err.message : String(err));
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

  return { isReady, error, execQuery, loadSeed, resetDb };
}
