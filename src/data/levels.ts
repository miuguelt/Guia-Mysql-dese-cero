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
    title: "3. Ordenando Resultados (ORDER BY)",
    description: "Ordena los resultados usando ORDER BY.",
    theory: "Puedes ordenar los resultados con `ORDER BY`. Por defecto se ordena de forma ascendente (ASC), pero puedes usar descendente (DESC).\n\n`SELECT nombre FROM empleados ORDER BY nombre DESC;`",
    task: "Selecciona el nombre y la edad de la tabla `usuarios` ordenados por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT nombre, edad FROM usuarios ORDER BY edad DESC;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "4. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (por defecto INNER JOIN) permite unirlos basándose en una columna en común.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    title: "5. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores en filas de resumen, como encontrar la cantidad de clientes en cada país. Suele usarse con funciones de agregación (`COUNT`, `MAX`, `MIN`, `SUM`, `AVG`).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`. Muestra la categoría y la cantidad.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "6. Funciones Agregadas (HAVING)",
    description: "Filtrando datos agrupados con HAVING.",
    theory: "La cláusula `HAVING` se añadió a SQL porque la palabra clave `WHERE` no se puede usar con funciones agregadas.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra la categoría y la cantidad de productos, pero solo para aquellas categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Teclado', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "7. Creación de Tablas e Índices",
    description: "Usando DDL para definir la estructura y optimizar la base de datos.",
    theory: "SQL permite crear la estructura con `CREATE TABLE`. Para mejorar el rendimiento en búsquedas frecuentes, se usan los índices: `CREATE INDEX idx_nombre ON empleados(nombre);`.\nNota: Una consulta DDL no devuelve resultados, haz un `SELECT` después de crear el índice para validarlo.",
    task: "Crea un índice llamado `idx_precio` en la columna `precio` de la tabla `productos`. Luego, ejecuta un `SELECT * FROM productos;` para pasar la validación.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50);
    `,
    expectedQuery: "CREATE INDEX idx_precio ON productos(precio); SELECT * FROM productos;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "8. Subconsultas Complejas",
    description: "Consultas anidadas avanzadas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "9. Transacciones",
    description: "Asegurando la integridad de los datos.",
    theory: "Las transacciones aseguran que una serie de operaciones se ejecuten completamente o no se ejecuten en absoluto. Usamos `BEGIN TRANSACTION;`, seguido de sentencias SQL, y luego `COMMIT;` para guardar o `ROLLBACK;` para deshacer.\nNota: Ejecuta un `SELECT` final para validarlo.",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta el producto ('E', 200) en `productos`, y haz `COMMIT;`. Termina con `SELECT * FROM productos;`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50);
    `,
    expectedQuery: "BEGIN TRANSACTION; INSERT INTO productos (nombre, precio) VALUES ('E', 200); COMMIT; SELECT * FROM productos;"
  },
  // Nivel 5: Explorador
  {
    id: "lvl5-1",
    level: 5,
    title: "10. Explorador Libre",
    description: "Modo Sandbox: Crea, inserta y explora sin validaciones.",
    theory: "¡Has llegado al Explorador Libre! En este modo no hay respuestas incorrectas. Aquí puedes experimentar libremente.\n\nCrea tablas con `CREATE TABLE`, inserta datos con `INSERT INTO`, modifica con `UPDATE` y consulta con `SELECT`.\n\nObserva el Panel de Esquema a la izquierda para ver cómo se estructuran las tablas que creas.",
    task: "Escribe tus propias consultas SQL. Por ejemplo, intenta crear una tabla de 'juegos', inserta algunos registros y haz una consulta. ¡Explora!",
    seed: `
      -- Base de datos limpia. ¡Empieza a construir!
    `,
    expectedQuery: "",
    isFreeExplorer: true
  }
];
