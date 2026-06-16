with open('src/components/Sidebar.tsx', 'r') as f:
    content = f.read()

# Import useMemo
content = content.replace("import { CheckCircle, Circle } from 'lucide-react';", "import { CheckCircle, Circle } from 'lucide-react';\nimport { useMemo } from 'react';")

# Add Nivel 5 and update loop
content = content.replace('const levels = [1, 2, 3, 4];', 'const levels = [1, 2, 3, 4, 5];')
content = content.replace('const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro"];', 'const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];')

# Add useMemo for completedLessons
content = content.replace('const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];', 'const levelNames = ["Fundamentos", "Intermedio", "Avanzado", "Maestro", "Explorador Libre"];\n\n  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);')
content = content.replace('const isCompleted = completedLessons.includes(lesson.id);', 'const isCompleted = completedSet.has(lesson.id);')

with open('src/components/Sidebar.tsx', 'w') as f:
    f.write(content)
