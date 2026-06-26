import re

with open('src/hooks/useDatabase.ts', 'r') as f:
    content = f.read()

content = content.replace(
    '  const loadSeed = useCallback((seedSql: string) => {\n    if (!db) return;\n    try {\n      resetDb();',
    '  const loadSeed = useCallback((seedSql: string) => {\n    if (!db) return;\n    try {\n      resetDb();\n      if (!seedSql) return;\n'
)

with open('src/hooks/useDatabase.ts', 'w') as f:
    f.write(content)
