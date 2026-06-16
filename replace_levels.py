import re

with open('src/data/levels.ts', 'r') as f:
    content = f.read()

# Add isFreeExplorer?: boolean to Lesson interface
content = content.replace('level: number;', 'level: number;\n  isFreeExplorer?: boolean;')

# Define the new lessons
level1_3 = """  {
    id: "lvl1-3",
    level: 1,
    title: "3. Ordenando (ORDER BY)",
    description: "Ordena los resultados usando ORDER BY.",
    theory: "Para ordenar resultados usamos ORDER BY.\\n\\n`SELECT * FROM tabla ORDER BY columna ASC|DESC;`",
    task: "Selecciona usuarios ordenados por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando (LIMIT)",
    description: "Limita la cantidad de resultados devueltos.",
    theory: "LIMIT se usa para restringir el número de filas.\\n\\n`SELECT * FROM tabla LIMIT 5;`",
    task: "Selecciona el usuario más joven (1 solo resultado).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 1;"
  },"""

level2_2 = """  {
    id: "lvl2-2",
    level: 2,
    title: "4. LEFT JOIN",
    description: "Muestra todos los registros de la tabla izquierda.",
    theory: "LEFT JOIN devuelve todos los registros de la tabla izquierda, y las coincidencias de la derecha.\\n\\n`SELECT * FROM a LEFT JOIN b ON a.id = b.id;`",
    task: "Muestra todos los clientes y sus pedidos, incluso si no tienen pedidos.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER, cliente_id INTEGER, total REAL);
      INSERT INTO clientes (nombre) VALUES ('Ana'), ('Bob');
      INSERT INTO pedidos (id, cliente_id, total) VALUES (1, 1, 100);
    `,
    expectedQuery: "SELECT clientes.nombre, pedidos.total FROM clientes LEFT JOIN pedidos ON clientes.id = pedidos.cliente_id;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "5. Filtrando grupos (HAVING)",
    description: "Filtra resultados después de agrupar.",
    theory: "HAVING se usa junto a GROUP BY para filtrar grupos (ya que WHERE no admite funciones agregadas).\\n\\n`SELECT cat, COUNT(*) FROM prod GROUP BY cat HAVING COUNT(*) > 1;`",
    task: "Muestra las categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE prod (id INTEGER PRIMARY KEY, cat TEXT);
      INSERT INTO prod (cat) VALUES ('A'), ('A'), ('B');
    `,
    expectedQuery: "SELECT cat, COUNT(*) FROM prod GROUP BY cat HAVING COUNT(*) > 1;"
  },"""

level3_2 = """  {
    id: "lvl3-2",
    level: 3,
    title: "5. Índices",
    description: "Optimiza consultas con índices.",
    theory: "Los índices aceleran las búsquedas de datos.\\n\\n`CREATE INDEX idx_col ON tabla(col);`",
    task: "Crea un índice en la columna nombre y luego selecciona todos los usuarios.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO usuarios (nombre) VALUES ('A');
    `,
    expectedQuery: "CREATE INDEX idx_nombre ON usuarios(nombre); SELECT * FROM usuarios;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "6. Transacciones",
    description: "Usa transacciones para asegurar la integridad.",
    theory: "BEGIN TRANSACTION inicia, COMMIT confirma, ROLLBACK deshace.\\n\\n`BEGIN TRANSACTION; UPDATE... COMMIT;`",
    task: "Inicia transacción, actualiza el saldo a 50 del id 1 y haz commit. Luego selecciona todo.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (id, saldo) VALUES (1, 100);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = 50 WHERE id = 1; COMMIT; SELECT * FROM cuentas;"
  },"""

level5_1 = """  // Nivel 5: Explorador
  {
    id: "lvl5-1",
    level: 5,
    isFreeExplorer: true,
    title: "1. Explorador Libre",
    description: "Modo Sandbox.",
    theory: "Explora la BD libremente. Puedes crear tablas, insertar datos y ejecutar las consultas que desees. Usa el panel de esquema para ver tus tablas.",
    task: "Crea tus propias tablas e inserta datos. ¡No hay reglas aquí!",
    seed: "",
    expectedQuery: "SELECT 1;"
  }"""

# Insert levels by finding "// Nivel X" comments
content = re.sub(r'(// Nivel 2: Intermedio)', level1_3 + r'\n  \1', content)
content = re.sub(r'(// Nivel 3: Avanzado)', level2_2 + r'\n  \1', content)
content = re.sub(r'(// Nivel 4: Maestro)', level3_2 + r'\n  \1', content)
content = re.sub(r'(];)', level5_1 + r'\n\1', content)

with open('src/data/levels.ts', 'w') as f:
    f.write(content)
