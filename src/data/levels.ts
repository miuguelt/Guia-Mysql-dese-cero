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
    title: "4. Filtrando Grupos (HAVING)",
    description: "Uso de HAVING con GROUP BY.",
    theory: "`HAVING` es como `WHERE` pero se usa con `GROUP BY` para filtrar grupos de resultados en lugar de filas individuales.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Encuentra las categorías que tienen más de un producto en la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Teclado', 'Electronica'), ('Mesa', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "5. Creando Índices",
    description: "Acelera las consultas creando índices.",
    theory: "Los índices en una base de datos funcionan como el índice de un libro, permitiendo encontrar datos más rápido.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\n*Nota: Para validar el reto, primero crea el índice y luego ejecuta un SELECT.*",
    task: "Crea un índice llamado `idx_cat` en la columna `categoria` de la tabla `productos`. Después, selecciona todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica');
    `,
    expectedQuery: "CREATE INDEX idx_cat ON productos(categoria); SELECT * FROM productos;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "6. Transacciones (TCL)",
    description: "Asegura la integridad de los datos usando transacciones.",
    theory: "Las transacciones agrupan varias operaciones SQL en una sola unidad de trabajo.\n\n`BEGIN TRANSACTION;`\n`UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;`\n`COMMIT;`\n\n*Nota: Para validar el reto, finaliza con un SELECT para ver los cambios.*",
    task: "Inicia una transacción, actualiza el `saldo` del usuario con `id = 1` restando 50, confirma la transacción (COMMIT) y luego selecciona toda la tabla `cuentas`.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (saldo) VALUES (500), (200);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 50 WHERE id = 1; COMMIT; SELECT * FROM cuentas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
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
    id: "lvl4-2",
    level: 4,
    title: "8. Mini-proyecto: Sistema de Ventas",
    description: "Resuelve un problema complejo de negocio.",
    theory: "En el mundo real, a menudo necesitas combinar JOINs, GROUP BY, funciones agregadas y ordenamiento para generar reportes valiosos.",
    task: "Muestra el nombre de cada cliente y el monto total que han gastado (como 'total_gastado'). Solo incluye clientes que han gastado más de 100 en total. Ordena el resultado por 'total_gastado' de forma descendente.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE ordenes (id INTEGER PRIMARY KEY, cliente_id INTEGER, monto REAL);
      INSERT INTO clientes (nombre) VALUES ('Empresa A'), ('Startup B'), ('Local C');
      INSERT INTO ordenes (cliente_id, monto) VALUES (1, 150), (1, 200), (2, 50), (3, 300), (2, 20);
    `,
    expectedQuery: "SELECT clientes.nombre, SUM(ordenes.monto) as total_gastado FROM clientes JOIN ordenes ON clientes.id = ordenes.cliente_id GROUP BY clientes.id HAVING total_gastado > 100 ORDER BY total_gastado DESC;"
  }
];
