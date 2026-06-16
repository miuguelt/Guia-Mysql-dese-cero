with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('setQuery("-- Escribe tu código SQL aquí\n");', 'setQuery("-- Escribe tu código SQL aquí\\n");')

with open('src/App.tsx', 'w') as f:
    f.write(content)
