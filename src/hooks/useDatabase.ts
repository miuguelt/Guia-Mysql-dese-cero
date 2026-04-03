import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';

// Helper to strip comments and check if query is generally safe
export function isSafeQuery(query: string): boolean {
  const stripComments = (sql: string) => {
    return sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  };

  const clean = stripComments(query).toLowerCase().trim();

  if (clean === '') return false;

  // En modo sandbox, permitimos DML y DDL básico
  // Filtramos comandos muy destructivos de sqlite internos o pragmas raros si quisieramos
  // pero sql.js corre en memoria en cliente, el riesgo es nulo.
  // Sin embargo, podemos bloquear cosas como 'ATTACH DATABASE' si se desea.
  if (clean.includes('attach database')) {
    return false;
  }

  return true;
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

  const execQuery = useCallback((query: string): QueryResults[] | null => {
    if (!db) {
      setError("Database is not ready");
      return null;
    }

    if (!isSafeQuery(query)) {
      setError("Consulta no permitida o vacía.");
      return null;
    }

    try {
      setError(null);
      const results = db.exec(query) as QueryResults[];
      return results;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unknown execution error');
      }
      return null;
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
      if (tablesRes.length > 0 && tablesRes[0].values.length > 0) {
        const tables = tablesRes[0].values.map(row => row[0]);
        for (const table of tables) {
          db.run(`DROP TABLE IF EXISTS "${table}"`);
        }
      }
    } catch (err) {
      console.error("Error resetting DB:", err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      resetDb();
      if (seedSql.trim() !== '') {
        db.run(seedSql);
      }
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Seed Error: ${err.message}`);
      } else {
        setError('Unknown Seed Error');
      }
    }
  }, [db, resetDb]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
