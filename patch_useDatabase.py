import re

with open('src/hooks/useDatabase.ts', 'r') as f:
    content = f.read()

# Add resetDb function inside useDatabase
reset_db_code = """
  const resetDb = useCallback(() => {
    if (!db) return;
    try {
      // Find all user tables and views
      const results = db.exec(`
        SELECT name, type
        FROM sqlite_master
        WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%';
      `);

      if (results.length > 0 && results[0].values.length > 0) {
        results[0].values.forEach(row => {
          const name = row[0];
          const type = row[1];
          db.exec(`DROP ${type === 'view' ? 'VIEW' : 'TABLE'} IF EXISTS "${name}";`);
        });
      }
    } catch (err: unknown) {
      console.error("Error resetting DB", err);
    }
  }, [db]);
"""

# Insert resetDb before loadSeed
content = re.sub(
    r'(  const loadSeed = useCallback)',
    reset_db_code + r'\n\1',
    content
)

# Update loadSeed to call resetDb() and catch to unknown
content = re.sub(
    r'(const loadSeed = useCallback\(\(seedSql: string\) => \{\n    if \(!db\) return;\n    try \{)',
    r'\1\n      resetDb();',
    content
)

content = content.replace(
    'catch (err: any) {\n      setError(`Seed Error: ${err.message}`);\n    }',
    'catch (err: unknown) {\n      setError(`Seed Error: ${err instanceof Error ? err.message : String(err)}`);\n    }'
)

content = content.replace(
    'catch (err: any) {\n      setError(err.message);\n      return null;\n    }',
    'catch (err: unknown) {\n      setError(err instanceof Error ? err.message : String(err));\n      return null;\n    }'
)

# Add resetDb to the exported interface
content = content.replace(
    'return { isReady, error, execQuery, loadSeed };',
    'return { isReady, error, execQuery, loadSeed, resetDb };'
)


with open('src/hooks/useDatabase.ts', 'w') as f:
    f.write(content)
