export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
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
    description: "Ordenar datos de manera ascendente o descendente.",
    theory: "Para ordenar los resultados de una consulta usamos `ORDER BY`. Puedes ordenar de forma ascendente (por defecto, `ASC`) o descendente (`DESC`).\n\n`SELECT * FROM productos ORDER BY precio DESC;`",
    task: "Selecciona todos los productos ordenados por su precio de mayor a menor.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('Laptop', 1200), ('Ratón', 25), ('Teclado', 75), ('Monitor', 300);
    `,
    expectedQuery: "SELECT * FROM productos ORDER BY precio DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando Resultados (LIMIT)",
    description: "Restringir el número de filas devueltas.",
    theory: "Cuando solo te interesan los primeros resultados, usas `LIMIT`.\n\n`SELECT * FROM ranking ORDER BY puntos DESC LIMIT 3;`",
    task: "Encuentra los 2 productos más caros de la tabla.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('Laptop', 1200), ('Ratón', 25), ('Teclado', 75), ('Monitor', 300);
    `,
    expectedQuery: "SELECT * FROM productos ORDER BY precio DESC LIMIT 2;"
  },

  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "5. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` permite unirlos en base a una columna en común.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    title: "6. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones de agregación.",
    theory: "`GROUP BY` agrupa filas con valores idénticos para poder usar funciones como `COUNT`, `SUM`, o `AVG`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electrónica'), ('Ratón', 'Electrónica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Filtrando Grupos (HAVING)",
    description: "Filtra resultados después de agruparlos.",
    theory: "Así como `WHERE` filtra filas antes de agrupar, `HAVING` filtra grupos después de hacer el `GROUP BY`.\n\n`SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electrónica'), ('Ratón', 'Electrónica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Lámpara', 'Decoración');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  {
    id: "lvl2-4",
    level: 2,
    title: "8. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otra consulta principal.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },

  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "9. Índices",
    description: "Acelerando la búsqueda de datos.",
    theory: "Los índices mejoran la velocidad de las consultas. En SQLite se crean usando `CREATE INDEX`.\n\n`CREATE INDEX idx_nombre ON usuarios(nombre);`\n\n*Nota: Crea el índice y luego haz un SELECT final para validar.*",
    task: "Crea un índice llamado `idx_email` en la columna `email` de la tabla `usuarios`, y luego haz un `SELECT * FROM usuarios;`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, email TEXT);
      INSERT INTO usuarios (nombre, email) VALUES ('Ana', 'ana@email.com');
    `,
    expectedQuery: "SELECT * FROM usuarios;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "10. Transacciones",
    description: "Asegurando la integridad de los datos.",
    theory: "Las transacciones agrupan varias operaciones de modo que se ejecuten todas o ninguna. Usamos `BEGIN TRANSACTION` y `COMMIT` o `ROLLBACK`.\n\n*Haz tus operaciones y termina con un SELECT para validar los cambios.*",
    task: "Inicia una transacción, inserta un banco con el nombre 'Banco X', confirma la transacción (COMMIT), y muestra toda la tabla `bancos`.",
    seed: `
      CREATE TABLE bancos (id INTEGER PRIMARY KEY, nombre TEXT);
    `,
    expectedQuery: "SELECT * FROM bancos;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "11. Vistas (Views)",
    description: "Tablas virtuales basadas en consultas.",
    theory: "Una Vista (`VIEW`) es una consulta SQL que se guarda como si fuera una tabla para facilitar consultas complejas recurrentes.\n\n`CREATE VIEW vista_empleados AS SELECT * FROM empleados WHERE activo = 1;`",
    task: "Crea una vista llamada `vista_activos` que contenga solo a los usuarios con estado 'activo'. Luego, haz un SELECT a la vista.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, estado TEXT);
      INSERT INTO usuarios (nombre, estado) VALUES ('Ana', 'activo'), ('Juan', 'inactivo'), ('Luis', 'activo');
    `,
    expectedQuery: "SELECT * FROM vista_activos;"
  },

  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "12. Proyecto: Sistema de Ventas",
    description: "Consulta compleja con múltiples JOINs y agrupaciones.",
    theory: "En este caso real debes unir clientes, pedidos y detalles de pedidos para obtener el total gastado por cada cliente.",
    task: "Muestra el `nombre` del cliente y el `total_gastado` (suma de cantidad * precio) por cada cliente. Une las tablas clientes, pedidos y detalles.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE detalles (pedido_id INTEGER, producto TEXT, cantidad INTEGER, precio REAL);
      INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Carlos');
      INSERT INTO pedidos VALUES (101, 1), (102, 2), (103, 1);
      INSERT INTO detalles VALUES (101, 'A', 2, 10.0), (102, 'B', 1, 50.0), (103, 'A', 1, 10.0);
    `,
    expectedQuery: "SELECT c.nombre, SUM(d.cantidad * d.precio) as total_gastado FROM clientes c JOIN pedidos p ON c.id = p.cliente_id JOIN detalles d ON p.id = d.pedido_id GROUP BY c.nombre;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "13. Proyecto: Sistema Académico",
    description: "Encontrar alumnos con nota superior a la media de su curso.",
    theory: "Combina tus conocimientos de subconsultas, agrupaciones y JOINs para resolver este problema.",
    task: "Muestra el nombre del alumno y su nota, solo para aquellos alumnos cuya nota sea mayor al promedio de todos los alumnos en su mismo curso.",
    seed: `
      CREATE TABLE cursos (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE alumnos (id INTEGER PRIMARY KEY, nombre TEXT, curso_id INTEGER, nota REAL);
      INSERT INTO cursos VALUES (1, 'Matemáticas'), (2, 'Historia');
      INSERT INTO alumnos VALUES (1, 'Ana', 1, 9.5), (2, 'Juan', 1, 6.0), (3, 'Carlos', 2, 8.0), (4, 'Luis', 2, 9.0), (5, 'Marta', 1, 7.5);
    `,
    expectedQuery: "SELECT a.nombre, a.nota FROM alumnos a WHERE a.nota > (SELECT AVG(a2.nota) FROM alumnos a2 WHERE a2.curso_id = a.curso_id);"
  }
];
