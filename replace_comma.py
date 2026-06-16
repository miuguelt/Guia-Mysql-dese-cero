with open('src/data/levels.ts', 'r') as f:
    content = f.read()
content = content.replace('}\n  // Nivel 5', '},\n  // Nivel 5')
with open('src/data/levels.ts', 'w') as f:
    f.write(content)
