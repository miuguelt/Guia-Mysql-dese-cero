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
    title: "3. Ordenando resultados (ORDER BY)",
    description: "Uso de la cláusula ORDER BY para ordenar datos.",
    theory: "La cláusula `ORDER BY` permite ordenar los resultados de una consulta por una o más columnas, de forma ascendente (ASC) o descendente (DESC).\n\n`SELECT * FROM empleados ORDER BY edad DESC;`",
    task: "Selecciona a todos los usuarios ordenados por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando resultados (LIMIT)",
    description: "Uso de LIMIT para restringir el número de filas.",
    theory: "La cláusula `LIMIT` se usa para especificar el número máximo de registros que queremos que la consulta devuelva. Muy útil para paginación o buscar el 'top N'.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 3;`",
    task: "Obtén los 2 usuarios más jóvenes de la base de datos.",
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
    title: "5. Uniendo tablas (INNER JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `INNER JOIN` (o simplemente `JOIN`) devuelve las filas que tienen coincidencias en ambas tablas.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    title: "6. Left Join",
    description: "Uso de LEFT JOIN para mantener registros de la tabla izquierda.",
    theory: "`LEFT JOIN` devuelve todas las filas de la tabla izquierda y las filas coincidentes de la tabla derecha. Si no hay coincidencia, el resultado es NULL en el lado derecho.\n\n`SELECT clientes.nombre, pedidos.total FROM clientes LEFT JOIN pedidos ON ...`",
    task: "Muestra todos los clientes y los totales de sus pedidos, incluso si no han hecho ningún pedido.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);
      INSERT INTO clientes (nombre) VALUES ('Ana'), ('Carlos'), ('Luis');
      INSERT INTO pedidos (cliente_id, total) VALUES (1, 150.5);
    `,
    expectedQuery: "SELECT clientes.nombre, pedidos.total FROM clientes LEFT JOIN pedidos ON clientes.id = pedidos.cliente_id;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n\nFunciones de agregación comunes: COUNT, SUM, AVG, MAX, MIN.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-4",
    level: 2,
    title: "8. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados agrupados.",
    theory: "La cláusula `HAVING` se añadió a SQL porque la palabra clave `WHERE` no se puede usar con funciones de agregación.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "9. Índices",
    description: "Acelera las consultas usando índices.",
    theory: "Un índice en SQL funciona como el índice de un libro; permite a la base de datos encontrar datos más rápidamente sin tener que leer cada fila.\n\n`CREATE INDEX idx_nombre ON usuarios(nombre);`",
    task: "Crea un índice llamado `idx_email` en la columna `email` de la tabla `usuarios` y luego haz un `SELECT * FROM usuarios;` para verificar.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, email TEXT);
      INSERT INTO usuarios (nombre, email) VALUES ('Ana', 'ana@email.com');
    `,
    expectedQuery: "CREATE INDEX idx_email ON usuarios(email); SELECT * FROM usuarios;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "10. Transacciones",
    description: "Asegura la integridad de las operaciones con transacciones.",
    theory: "Las transacciones garantizan que una serie de operaciones se completen con éxito o fallen todas juntas.\n\n`BEGIN TRANSACTION; UPDATE cuenta SET saldo = saldo - 10; COMMIT;`\n(Nota: Si falla, usas `ROLLBACK`).",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta un nuevo usuario ('Pedro', 40) en la tabla `usuarios`, y termina con `SELECT * FROM usuarios;`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25);
    `,
    expectedQuery: "BEGIN TRANSACTION; INSERT INTO usuarios(nombre, edad) VALUES('Pedro', 40); SELECT * FROM usuarios;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "11. Vistas (Views)",
    description: "Crea consultas virtuales y reutilizables.",
    theory: "Una Vista es una consulta SQL guardada como una tabla virtual. Es muy útil para simplificar consultas complejas.\n\n`CREATE VIEW vista_empleados AS SELECT nombre FROM empleados WHERE activo = 1;`",
    task: "Crea una vista llamada `vista_mayores` que seleccione a los usuarios con edad > 25. Termina con `SELECT * FROM vista_mayores;`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 20), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "CREATE VIEW vista_mayores AS SELECT * FROM usuarios WHERE edad > 25; SELECT * FROM vista_mayores;"
  },
  {
    id: "lvl3-4",
    level: 3,
    title: "12. Optimizando con EXPLAIN",
    description: "Descubre cómo la base de datos ejecuta tu consulta.",
    theory: "Añadir `EXPLAIN QUERY PLAN` o `EXPLAIN` antes de una consulta te dice cómo el motor SQL planea ejecutarla, ayudándote a encontrar cuellos de botella.\n\n`EXPLAIN SELECT * FROM usuarios WHERE edad = 20;`",
    task: "Usa `EXPLAIN` para analizar la consulta: `SELECT * FROM usuarios;`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 20);
    `,
    expectedQuery: "EXPLAIN SELECT * FROM usuarios;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "13. Subconsultas y CTEs",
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
    id: "lvl4-2",
    level: 4,
    title: "14. Mini-proyecto: Sistema de Ventas",
    description: "Aplica lo aprendido en un entorno de ventas real.",
    theory: "En un sistema real, tendrás que unir clientes, pedidos y detalles de pedidos usando múltiples JOINs y funciones de agregación.",
    task: "Obtén el `nombre` de cada cliente y el monto `total_gastado` (suma de cantidad * precio de sus pedidos). Ordena de mayor a menor gasto.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE detalle_pedidos (pedido_id INTEGER, producto TEXT, cantidad INTEGER, precio REAL);

      INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Carlos');
      INSERT INTO pedidos VALUES (101, 1), (102, 2), (103, 1);
      INSERT INTO detalle_pedidos VALUES (101, 'Mouse', 2, 20), (102, 'Teclado', 1, 50), (103, 'Monitor', 1, 150);
    `,
    expectedQuery: "SELECT c.nombre, SUM(dp.cantidad * dp.precio) as total_gastado FROM clientes c JOIN pedidos p ON c.id = p.cliente_id JOIN detalle_pedidos dp ON p.id = dp.pedido_id GROUP BY c.nombre ORDER BY total_gastado DESC;"
  },
  {
    id: "lvl4-3",
    level: 4,
    title: "15. Mini-proyecto: Sistema Bancario",
    description: "Manejo de transacciones financieras.",
    theory: "Un sistema bancario requiere consistencia absoluta. Debes ser capaz de cruzar cuentas, transacciones y calcular saldos actuales.",
    task: "Calcula el saldo actual de todas las cuentas. El saldo es la suma de los 'deposito' menos la suma de los 'retiro'. Muestra `cuenta_id` y `saldo`.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, cliente TEXT);
      CREATE TABLE transacciones (id INTEGER PRIMARY KEY, cuenta_id INTEGER, tipo TEXT, monto REAL);

      INSERT INTO cuentas VALUES (1, 'Ana'), (2, 'Carlos');
      INSERT INTO transacciones VALUES (1, 1, 'deposito', 1000), (2, 1, 'retiro', 200), (3, 2, 'deposito', 500), (4, 1, 'retiro', 100);
    `,
    expectedQuery: "SELECT cuenta_id, SUM(CASE WHEN tipo = 'deposito' THEN monto ELSE -monto END) as saldo FROM transacciones GROUP BY cuenta_id;"
  }
];
