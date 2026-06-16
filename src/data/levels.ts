export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
  isFreeExplorer?: boolean;
}

export const lessons: Lesson[] = [
  // Nivel 1: Fundamentos
  {
    id: "lvl1-1",
    level: 1,
    title: "1. ¿Qué es una Base de Datos?",
    description: "Introducción a bases de datos relacionales y SELECT básico.",
    theory: "Una base de datos almacena información estructurada en tablas (filas y columnas). Para leer datos, usamos la sentencia `SELECT`.\n\n`SELECT * FROM empleados;` selecciona todas las columnas de la tabla empleados.",
    task: "Selecciona todas las columnas de la tabla `usuarios`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios;"
  },
  {
    id: "lvl1-2",
    level: 1,
    title: "2. Filtrando datos (WHERE)",
    description: "Uso de la cláusula WHERE para filtrar.",
    theory: "A veces no quieres todos los datos, solo los que cumplen una condición. Para eso usamos `WHERE`.\n\n`SELECT * FROM empleados WHERE edad > 25;`",
    task: "Selecciona a todos los usuarios que tengan más de 25 años.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios WHERE edad > 25;"
  },
    {
    id: "lvl1-3",
    level: 1,
    title: "3. Ordenando (ORDER BY)",
    description: "Ordena los resultados usando ORDER BY.",
    theory: "Para ordenar resultados usamos ORDER BY.\n\n`SELECT * FROM tabla ORDER BY columna ASC|DESC;`",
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
    theory: "LIMIT se usa para restringir el número de filas.\n\n`SELECT * FROM tabla LIMIT 5;`",
    task: "Selecciona el usuario más joven (1 solo resultado).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 1;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "3. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` permite unirlos.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
    task: "Une la tabla `clientes` y `pedidos` para mostrar el nombre del cliente y el total de su pedido.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);
      INSERT INTO clientes (nombre) VALUES ('Ana'), ('Carlos');
      INSERT INTO pedidos (cliente_id, total) VALUES (1, 150.5), (2, 300.0);
    `,
    expectedQuery: "SELECT clientes.nombre, pedidos.total FROM clientes JOIN pedidos ON clientes.id = pedidos.cliente_id;"
  },
    {
    id: "lvl2-2",
    level: 2,
    title: "4. LEFT JOIN",
    description: "Muestra todos los registros de la tabla izquierda.",
    theory: "LEFT JOIN devuelve todos los registros de la tabla izquierda, y las coincidencias de la derecha.\n\n`SELECT * FROM a LEFT JOIN b ON a.id = b.id;`",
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
    theory: "HAVING se usa junto a GROUP BY para filtrar grupos (ya que WHERE no admite funciones agregadas).\n\n`SELECT cat, COUNT(*) FROM prod GROUP BY cat HAVING COUNT(*) > 1;`",
    task: "Muestra las categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE prod (id INTEGER PRIMARY KEY, cat TEXT);
      INSERT INTO prod (cat) VALUES ('A'), ('A'), ('B');
    `,
    expectedQuery: "SELECT cat, COUNT(*) FROM prod GROUP BY cat HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "4. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
    {
    id: "lvl3-2",
    level: 3,
    title: "5. Índices",
    description: "Optimiza consultas con índices.",
    theory: "Los índices aceleran las búsquedas de datos.\n\n`CREATE INDEX idx_col ON tabla(col);`",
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
    theory: "BEGIN TRANSACTION inicia, COMMIT confirma, ROLLBACK deshace.\n\n`BEGIN TRANSACTION; UPDATE... COMMIT;`",
    task: "Inicia transacción, actualiza el saldo a 50 del id 1 y haz commit. Luego selecciona todo.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (id, saldo) VALUES (1, 100);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = 50 WHERE id = 1; COMMIT; SELECT * FROM cuentas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "5. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  // Nivel 5: Explorador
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
  }
];
