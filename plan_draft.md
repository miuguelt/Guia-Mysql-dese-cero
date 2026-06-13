1. **Setup ESLint & PWA**
   - Create `eslint.config.js` with flat config for React and TypeScript.
   - Update `vite.config.ts` to include `vite-plugin-pwa` and setup PWA.
2. **Update Types and Database Hook**
   - Update `src/types.ts` to define `SqlValue` (`number | string | Uint8Array | null`) and type `QueryResults.values`.
   - Modify `src/hooks/useDatabase.ts` to implement `resetDb`, return `{ results, error }` synchronously, and use `unknown`/`instanceof Error` in `catch` blocks.
3. **Expand Lessons and Schema**
   - Update `src/data/levels.ts` to include `isFreeExplorer` flag and add Level 5 for "Free Explorer Mode".
   - Create `src/components/SchemaViewer.tsx` to visually display tables and columns, depending on `lastRun`.
4. **Refactor App and Components**
   - Update `src/App.tsx`: wrap `currentLesson` in `useMemo`, add `lastRun` state (using `useState(0)` initially), bypass validation for Explorer mode, and reload seed before/after expected query. Remove `AnimatePresence` to fix sticky state.
   - Update `src/components/Sidebar.tsx` to use a `Set` inside `useMemo` for `completedLessons`.
   - Update `src/components/ResultsTable.tsx` to remove `any` annotations.
5. **Enhance Validation Logic**
   - Implement `stripComments` in `src/utils/validation.ts`.
   - Update `validateQuery` to use regex with word boundaries `\b` for keyword validation, and validate against `userResults[userResults.length - 1]`.
6. **Complete pre commit steps**
   - Complete pre commit steps to make sure proper testing, verifications, reviews and reflections are done.
7. **Submit the change**
   - Submit the PR with standard code health PR structure.
