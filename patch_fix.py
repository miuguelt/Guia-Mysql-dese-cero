import sys

# src/hooks/useDatabase.ts
with open("src/hooks/useDatabase.ts", "r") as f:
    content = f.read()

content = content.replace(
    "} catch (err: unknown) {\n      const message = err instanceof Error ? err.message : 'Unknown error';\n      setError(err.message);\n      return { results: null, error: \"Database is not ready\" };",
    "} catch (err: unknown) {\n      const message = err instanceof Error ? err.message : 'Unknown error';\n      setError(message);\n      return { results: null, error: message };"
)

with open("src/hooks/useDatabase.ts", "w") as f:
    f.write(content)
