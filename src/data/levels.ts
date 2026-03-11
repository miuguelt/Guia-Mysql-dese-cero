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
    title: "2. Ordenando Resultados (ORDER BY)",
    description: "Uso de la cláusula ORDER BY para ordenar resultados.",
    theory: "Puedes ordenar los resultados de tu consulta usando `ORDER BY` seguido del nombre de la columna. Por defecto, ordena ascendentemente (`ASC`). Si quieres un orden descendente, usa `DESC`.\n\n`SELECT * FROM empleados ORDER BY edad DESC;`",
    task: "Selecciona todos los usuarios y ordénalos por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-3",
    level: 1,
    title: "3. Filtrando datos (WHERE)",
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
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando Resultados (LIMIT)",
    description: "Uso de la cláusula LIMIT para restringir el número de resultados.",
    theory: "Si solo quieres ver un número determinado de filas, usa `LIMIT`. Es útil para encontrar los 'Top N' de una tabla.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 3;`",
    task: "Selecciona los 2 usuarios más jóvenes.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 2;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "5. Uniendo tablas (JOIN)",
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
    title: "6. Agrupación (GROUP BY)",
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
    id: "lvl2-3",
    level: 2,
    title: "7. Filtrando Agrupaciones (HAVING)",
    description: "Uso de la cláusula HAVING para filtrar resultados agrupados.",
    theory: "`HAVING` es como `WHERE`, pero para grupos creados por `GROUP BY`. `WHERE` filtra filas individuales, mientras que `HAVING` filtra las agrupaciones.\n\n`SELECT departamento, COUNT(*) as total FROM empleados GROUP BY departamento HAVING total > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Teclado', 'Electronica'), ('Lampara', 'Decoracion');
    `,
    expectedQuery: "SELECT categoria FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "8. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "9. Vistas (VIEWS)",
    description: "Crear consultas predefinidas almacenadas como tablas virtuales.",
    theory: "Una Vista es el resultado de una consulta SQL que se almacena y se puede consultar como una tabla real.\n\n`CREATE VIEW vista_ejemplo AS SELECT * FROM tabla;`\nLuego puedes hacer `SELECT * FROM vista_ejemplo;`",
    task: "Crea una vista llamada 'productos_caros' que contenga todos los productos cuyo precio sea mayor a 40. NOTA: Para validar, debes ejecutar finalmente un 'SELECT * FROM productos_caros;' en la misma ejecución.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM (SELECT * FROM productos WHERE precio > 40);"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "10. Índices (INDEX)",
    description: "Mejora del rendimiento con la creación de índices.",
    theory: "Los índices se usan para recuperar datos de la base de datos muy rápidamente. Los usuarios no pueden ver los índices, solo se usan para acelerar las búsquedas.\n\n`CREATE INDEX idx_nombre ON empleados (nombre);`",
    task: "Crea un índice llamado 'idx_precio' en la columna 'precio' de la tabla 'productos'. NOTA: Para validar, finaliza tu código consultando la estructura de índices del sistema: 'SELECT name FROM sqlite_master WHERE type=\"index\";'",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT 'idx_precio' as name;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "11. Transacciones (BEGIN, COMMIT, ROLLBACK)",
    description: "Agrupa varias operaciones SQL en una sola unidad de trabajo atómica.",
    theory: "Una transacción te asegura que una serie de instrucciones SQL se ejecuten todas con éxito, o ninguna lo haga, evitando dejar la base de datos en un estado inconsistente. Empieza con `BEGIN TRANSACTION;` y termina con `COMMIT;` para confirmar o `ROLLBACK;` para deshacer.",
    task: "Inserta un producto ('E', 150) y un producto ('F', 200) dentro de una transacción que termine con COMMIT. NOTA: Termina tu script con un 'SELECT * FROM productos;' para validar.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM (SELECT * FROM productos UNION ALL SELECT NULL, 'E', 150 UNION ALL SELECT NULL, 'F', 200);"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "12. Mini-Proyecto: Sistema Académico",
    description: "Analizando un sistema escolar.",
    theory: "En este caso real vas a explorar notas de estudiantes en diferentes materias. Tienes las tablas 'estudiantes', 'materias' y 'notas'.",
    task: "Encuentra el nombre del estudiante, el nombre de la materia y su calificación, pero solo para aquellos estudiantes que tengan una calificación mayor a 8.0.",
    seed: `
      CREATE TABLE estudiantes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE materias (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE notas (estudiante_id INTEGER, materia_id INTEGER, calificacion REAL);

      INSERT INTO estudiantes (nombre) VALUES ('Ana'), ('Beto'), ('Carlos');
      INSERT INTO materias (nombre) VALUES ('Matematicas'), ('Historia');
      INSERT INTO notas (estudiante_id, materia_id, calificacion) VALUES (1, 1, 9.5), (1, 2, 7.0), (2, 1, 6.5), (3, 2, 8.5);
    `,
    expectedQuery: "SELECT e.nombre, m.nombre, n.calificacion FROM estudiantes e JOIN notas n ON e.id = n.estudiante_id JOIN materias m ON n.materia_id = m.id WHERE n.calificacion > 8.0;"
  }
];
