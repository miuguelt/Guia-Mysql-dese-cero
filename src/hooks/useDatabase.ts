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
      // Obtenemos todas las tablas creadas por el usuario
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      if (res && res.length > 0) {
        const tables = res[0].values.map(row => String(row[0]));
        for (const table of tables) {
          db.run(`DROP TABLE "${table}"`);
        }
      }

      // Obtenemos vistas
      const viewRes = db.exec("SELECT name FROM sqlite_master WHERE type='view'");
      if (viewRes && viewRes.length > 0) {
        const views = viewRes[0].values.map(row => String(row[0]));
        for (const view of views) {
          db.run(`DROP VIEW "${view}"`);
        }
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
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: any) {
      setError(`Seed Error: ${err.message}`);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
