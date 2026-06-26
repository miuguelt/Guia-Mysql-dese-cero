import re

with open('src/components/Sidebar.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    'const levels = [1, 2, 3, 4];',
    'const levels = [1, 2, 3, 4, 5];'
)

content = content.replace(
    'const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];',
    'const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];'
)

with open('src/components/Sidebar.tsx', 'w') as f:
    f.write(content)
