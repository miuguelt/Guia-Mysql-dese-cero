import { useState, useEffect, useCallback } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';

const isSafeQuery = (query: string): boolean => {
  const clean = query
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
    .toLowerCase();

  if (!clean) return true; // Let empty queries pass (returns empty results)

  const statements = clean.split(';').map(s => s.trim()).filter(s => s.length > 0);

  // Lista de palabras clave permitidas (se incluyen DML/DDL para permitir Explorador Libre)
  const allowedStartKeywords = [
    'select', 'with', 'values', 'pragma', 'explain',
    'create', 'insert', 'update', 'delete', 'drop',
    'alter', 'begin', 'commit', 'rollback'
  ];

  for (const stmt of statements) {
    const startsWithAllowed = allowedStartKeywords.some(kw => stmt.startsWith(kw));
    if (!startsWithAllowed) {
      return false;
    }
  }

  return true;
};

import { useStore } from '../store/useStore';

export function useDatabase() {
  const db = useStore(state => state.db);
  const setDb = useStore(state => state.setDb);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Si ya existe db global, solo marcamos listos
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
    }).catch(err => {
      if (isMounted) {
        console.error("Error initializing sql.js:", err);
        setError(`Error initializing the database engine: ${err.message || 'Unknown error'}. Make sure sql-wasm.wasm is loaded.`);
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

    if (!isSafeQuery(query)) {
      return { results: null, error: "Consulta no permitida o estructura inválida." };
    }

    try {
      const results = db.exec(query) as QueryResults[];
      return { results, error: null };
    } catch (err: unknown) {
      if (err instanceof Error) {
        return { results: null, error: err.message };
      }
      return { results: null, error: "Error desconocido en la ejecución." };
    }
  }, [db]);

  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables
      const res = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
      if (res.length > 0) {
        const tables = res[0].values;
        for (const table of tables) {
          const tableName = table[0] as string;
          // Use double quotes for identifiers in SQLite
          db.run(`DROP TABLE "${tableName}";`);
        }
      }
    } catch (err: unknown) {
      console.error("Error resetting database:", err);
    }
  }, [db]);

  const loadSeed = useCallback((seedSql: string) => {
    if (!db) return;
    try {
      db.run(seedSql);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(`Seed Error: ${err.message}`);
      } else {
        setError("Error desconocido cargando el seed.");
      }
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, resetDb };
}
