import re

with open('src/data/levels.ts', 'r') as f:
    content = f.read()

# Fix syntax error with missing comma
content = content.replace(
    '    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"\n  }\n\n  // Nivel 5: Explorador Libre',
    '    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"\n  },\n\n  // Nivel 5: Explorador Libre'
)

with open('src/data/levels.ts', 'w') as f:
    f.write(content)
