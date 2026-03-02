import { useState, useEffect, useCallback, useRef } from 'react';
import initSqlJs from 'sql.js';
import type { Database } from 'sql.js';
import type { QueryResults } from '../types';

const DB_STORAGE_KEY = 'sql-academy-explorer-db';

export function useDatabase() {
  const [db, setDb] = useState<Database | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sqlInstance = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    initSqlJs({
      locateFile: () => `/sql-wasm.wasm`
    }).then(SQL => {
      if (isMounted) {
        sqlInstance.current = SQL;
        setDb(new SQL.Database());
        setIsReady(true);
      }
    }).catch(err => {
      if (isMounted) {
        console.error("Error initializing sql.js:", err);
        setError(`Error initializing the database engine: ${err.message || 'Unknown error'}.`);
      }
    });

    return () => {
      isMounted = false;
      if (db) db.close();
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

  const loadSeed = useCallback((seedSql: string) => {
    if (!db || !sqlInstance.current) return;
    try {
      // Create a fresh DB for lessons
      const newDb = new sqlInstance.current.Database();
      newDb.run(seedSql);

      // Close old one to prevent memory leaks
      db.close();
      setDb(newDb);

      setError(null);
    } catch (err: any) {
      setError(`Seed Error: ${err.message}`);
    }
  }, [db]);

  const saveToLocalStorage = useCallback(() => {
    if (!db) return;
    try {
      const data = db.export();
      const base64 = btoa(
        new Uint8Array(data).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );
      localStorage.setItem(DB_STORAGE_KEY, base64);
    } catch (err) {
      console.error("Failed to save DB to local storage", err);
    }
  }, [db]);

  const loadFromLocalStorage = useCallback(() => {
    if (!sqlInstance.current) return;
    try {
      const base64 = localStorage.getItem(DB_STORAGE_KEY);
      if (base64) {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const newDb = new sqlInstance.current.Database(bytes);
        if (db) db.close();
        setDb(newDb);
      } else {
        // Create new empty
        const newDb = new sqlInstance.current.Database();
        if (db) db.close();
        setDb(newDb);
      }
      setError(null);
    } catch (err) {
      console.error("Failed to load DB from local storage", err);
      // Fallback to empty
      const newDb = new sqlInstance.current.Database();
      if (db) db.close();
      setDb(newDb);
    }
  }, [db]);

  return { isReady, error, execQuery, loadSeed, saveToLocalStorage, loadFromLocalStorage };
}
