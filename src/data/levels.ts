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
    title: "3. Orden y Límite",
    description: "Ordenando resultados con ORDER BY y limitando con LIMIT.",
    theory: "Puedes ordenar los resultados usando `ORDER BY` y limitar cuántos resultados obtener con `LIMIT`.\n\n`SELECT * FROM empleados ORDER BY edad DESC LIMIT 5;`",
    task: "Obtén los 2 usuarios más jóvenes de la tabla `usuarios` ordenando por edad de forma ascendente (ASC).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28), ('Pedro', 20);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 2;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "4. Uniendo tablas (JOIN)",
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
    title: "5. Agrupación (GROUP BY)",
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
    title: "6. Filtrando Grupos (HAVING)",
    description: "Usando HAVING para filtrar resultados agrupados.",
    theory: "`HAVING` es como un `WHERE`, pero se usa después de agrupar los datos con `GROUP BY`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Teclado', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "7. Subconsultas",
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
    title: "8. Índices",
    description: "Acelerar búsquedas con CREATE INDEX.",
    theory: "Un índice mejora la velocidad de las consultas a expensas de más espacio y un poco más de lentitud en INSERTS/UPDATES.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`",
    task: "Crea un índice llamado `idx_cat` en la columna `categoria` de la tabla `productos` y luego ejecuta `SELECT * FROM productos;`",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('P1', 'C1'), ('P2', 'C2');
    `,
    expectedQuery: "SELECT * FROM productos;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "9. Transacciones",
    description: "Mantener consistencia usando BEGIN y COMMIT.",
    theory: "Las transacciones agrupan comandos SQL. Si uno falla, puedes revertir todo con `ROLLBACK`. Si todos triunfan, confirmas con `COMMIT`.\n\n`BEGIN TRANSACTION; ... COMMIT;`",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta un nuevo cliente, y finaliza con `COMMIT;`. Luego, selecciona todos los clientes.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO clientes (nombre) VALUES ('Cliente1');
    `,
    expectedQuery: "SELECT * FROM clientes;"
  },
  {
    id: "lvl3-4",
    level: 3,
    title: "10. Vistas (Views)",
    description: "Guardar consultas complejas como tablas virtuales.",
    theory: "Una vista (`VIEW`) es como una tabla virtual basada en el resultado de una sentencia SQL. Puedes consultarla como una tabla normal.\n\n`CREATE VIEW vista_empleados AS SELECT nombre, departamento FROM empleados;`",
    task: "Crea una vista `vista_ventas` que seleccione `cliente_id` y `total` de la tabla `pedidos`. Luego ejecuta un SELECT sobre esta vista.",
    seed: `
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);
      INSERT INTO pedidos (cliente_id, total) VALUES (1, 100), (2, 200);
    `,
    expectedQuery: "SELECT * FROM vista_ventas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "11. Optimización (EXPLAIN)",
    description: "Analizar el plan de ejecución de una consulta.",
    theory: "Puedes usar `EXPLAIN QUERY PLAN` para ver cómo la base de datos va a ejecutar tu consulta. Esto ayuda a detectar consultas lentas.\n\n`EXPLAIN QUERY PLAN SELECT * FROM empleados WHERE nombre = 'Ana';`",
    task: "Utiliza `EXPLAIN QUERY PLAN` en una consulta que seleccione todos los registros de `usuarios` donde el `nombre` sea 'Ana'.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE INDEX idx_usuarios_nombre ON usuarios(nombre);
      INSERT INTO usuarios (nombre) VALUES ('Ana'), ('Carlos');
    `,
    expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE nombre = 'Ana';"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "12. Explorador Libre",
    description: "Sandbox libre para experimentar.",
    theory: "Este es un entorno de prueba donde puedes crear tablas, insertar datos, probar uniones complejas, crear índices y practicar lo aprendido sin restricciones de validación.",
    task: "¡Eres libre! Escribe cualquier consulta SQL.",
    seed: `
      CREATE TABLE estudiantes (id INTEGER PRIMARY KEY, nombre TEXT, grado TEXT);
      INSERT INTO estudiantes (nombre, grado) VALUES ('Alice', 'A'), ('Bob', 'B');
      CREATE TABLE cursos (id INTEGER PRIMARY KEY, titulo TEXT, creditos INTEGER);
      INSERT INTO cursos (titulo, creditos) VALUES ('SQL 101', 3), ('React', 4);
    `,
    expectedQuery: "SELECT * FROM estudiantes;", // doesn't matter, validation bypassed
    isFreeExplorer: true
  }
];
