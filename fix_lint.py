with open('src/components/ResultsTable.tsx', 'r') as f:
    content = f.read()

content = content.replace('(row: any[], rowIndex: number)', '(row, rowIndex: number)')
content = content.replace('(cell: any, cellIndex: number)', '(cell, cellIndex: number)')

with open('src/components/ResultsTable.tsx', 'w') as f:
    f.write(content)

with open('src/App.tsx', 'r') as f:
    app_content = f.read()

app_fix = """  useEffect(() => {
    let active = true;
    if (isReady && currentLesson) {
      setTimeout(() => {
        if (!active) return;
        setResults(null);
        setQueryError(null);
        setValidationResult(null);
        setQuery("-- Escribe tu código SQL aquí\\n");
        loadSeed(currentLesson.seed);
      }, 0);
    }
    return () => {
      active = false;
    };
  }, [isReady, currentLessonId, loadSeed, currentLesson]);"""
import re
app_content = re.sub(r'  useEffect\(\(\) => \{[\s\S]*?  \}, \[isReady, currentLessonId, loadSeed, currentLesson\]\);', app_fix, app_content)

app_content = app_content.replace('setQuery("-- Escribe tu código SQL aquí\\\\n");', 'setQuery("-- Escribe tu código SQL aquí\\n");')

with open('src/App.tsx', 'w') as f:
    f.write(app_content)

with open('src/data/levels.ts', 'r') as f:
    levels_content = f.read()

levels_content = re.sub(r'theory: `(.*?)\n\n`(.*?)``,', lambda m: f'theory: "{m.group(1)}\\n\\n`{m.group(2)}`",', levels_content)

with open('src/data/levels.ts', 'w') as f:
    f.write(levels_content)
