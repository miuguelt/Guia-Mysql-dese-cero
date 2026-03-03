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
  // --- Nivel 1: Fundamentos ---
  {
    id: "lvl1-1",
    level: 1,
    title: "1. ¿Qué es una Base de Datos?",
    description: "Introducción a bases de datos relacionales y SELECT básico.",
    theory: "Una base de datos almacena información estructurada en tablas (filas y columnas). Para leer datos, usamos la sentencia `SELECT`.\n\n`SELECT * FROM empleados;` selecciona todas las columnas de la tabla empleados.\n\nTambién puedes seleccionar columnas específicas:\n`SELECT nombre, edad FROM empleados;`",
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
    theory: "A veces no quieres todos los datos, solo los que cumplen una condición. Para eso usamos `WHERE`.\n\n`SELECT * FROM empleados WHERE edad > 25;`\n\nPuedes usar operadores como `=`, `<`, `>`, `<=`, `>=`, `!=`.",
    task: "Selecciona a todos los usuarios que tengan más de 25 años de la tabla `usuarios`.",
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
    description: "Uso de ORDER BY para ordenar los resultados.",
    theory: "Para ordenar los datos devueltos por tu consulta, usa `ORDER BY` seguido de la columna.\n\n`SELECT * FROM empleados ORDER BY salario DESC;`\n\n`ASC` ordena ascendentemente (por defecto) y `DESC` de forma descendente.",
    task: "Selecciona todos los usuarios y ordénalos por edad de mayor a menor (descendente).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando Resultados (LIMIT)",
    description: "Uso de LIMIT para restringir el número de filas.",
    theory: "Si solo necesitas unas pocas filas (por ejemplo, los 3 empleados con mayor salario), usa `LIMIT`.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 3;`",
    task: "Selecciona los 2 usuarios más jóvenes (menor edad) de la tabla `usuarios`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 2;"
  },

  // --- Nivel 2: Intermedio ---
  {
    id: "lvl2-1",
    level: 2,
    title: "1. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (o `INNER JOIN`) permite unir filas de dos o más tablas en base a una columna relacionada entre ellas.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    title: "2. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones de agregación.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen, usando funciones como `COUNT()`, `SUM()`, `AVG()`, `MAX()` o `MIN()`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Muestra la categoría y cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "3. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados agrupados.",
    theory: "Así como `WHERE` filtra filas antes de agrupar, `HAVING` filtra los grupos después de haber aplicado `GROUP BY`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra la categoría y la cantidad de productos, pero solo de aquellas categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Teclado', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },

  // --- Nivel 3: Avanzado ---
  {
    id: "lvl3-1",
    level: 3,
    title: "1. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE. Se ejecuta primero para proveer un valor a la consulta externa.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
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
    title: "2. Múltiples JOINs",
    description: "Uniendo más de dos tablas en una sola consulta.",
    theory: "Puedes encadenar múltiples `JOIN` para unir tres o más tablas en una misma consulta.\n\n`SELECT c.nombre, p.producto FROM clientes c JOIN facturas f ON c.id = f.cliente_id JOIN productos p ON f.producto_id = p.id;`",
    task: "Muestra el nombre del `estudiante`, el nombre del `curso` y la `nota` obtenida. Une las tablas `estudiantes`, `inscripciones` y `cursos`.",
    seed: `
      CREATE TABLE estudiantes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE cursos (id INTEGER PRIMARY KEY, nombre_curso TEXT);
      CREATE TABLE inscripciones (estudiante_id INTEGER, curso_id INTEGER, nota INTEGER);
      INSERT INTO estudiantes (nombre) VALUES ('Lucia'), ('Marcos');
      INSERT INTO cursos (nombre_curso) VALUES ('SQL'), ('Python');
      INSERT INTO inscripciones (estudiante_id, curso_id, nota) VALUES (1, 1, 9), (1, 2, 8), (2, 1, 10);
    `,
    expectedQuery: "SELECT estudiantes.nombre, cursos.nombre_curso, inscripciones.nota FROM estudiantes JOIN inscripciones ON estudiantes.id = inscripciones.estudiante_id JOIN cursos ON inscripciones.curso_id = cursos.id;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "3. Índices (Concepto)",
    description: "Mejorando el rendimiento con índices.",
    theory: "Un Índice es una estructura de datos que mejora la velocidad de las operaciones de lectura en una tabla. Aunque en conjuntos pequeños no se nota, en tablas de millones de registros es vital.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\nAquí, simula consultar los datos usando la columna indexada.",
    task: "Selecciona los datos del empleado cuyo 'email' es 'admin@empresa.com'. Asume que 'email' está indexado para búsquedas rápidas.",
    seed: `
      CREATE TABLE empleados (id INTEGER PRIMARY KEY, nombre TEXT, email TEXT);
      CREATE UNIQUE INDEX idx_email ON empleados(email);
      INSERT INTO empleados (nombre, email) VALUES ('Juan', 'juan@empresa.com'), ('Admin', 'admin@empresa.com');
    `,
    expectedQuery: "SELECT * FROM empleados WHERE email = 'admin@empresa.com';"
  },

  // --- Nivel 4: Maestro ---
  {
    id: "lvl4-1",
    level: 4,
    title: "Proyecto 1: Sistema de Ventas",
    description: "Analizando ventas complejas usando JOIN, GROUP BY y ORDER BY.",
    theory: "En el mundo real, deberás combinar todos tus conocimientos para extraer reportes de negocio de múltiples tablas (clientes, ordenes, detalles de orden, productos).\n\nPiensa en cómo se relacionan las entidades.",
    task: "Obtén el nombre de cada cliente y el monto total de dinero que ha gastado en todas sus compras. Ordena los resultados de mayor a menor gasto.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE ordenes (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE detalles_orden (orden_id INTEGER, producto_id INTEGER, cantidad INTEGER, precio_unitario REAL);

      INSERT INTO clientes (nombre) VALUES ('Empresa A'), ('Empresa B');
      INSERT INTO ordenes (id, cliente_id) VALUES (101, 1), (102, 1), (103, 2);
      INSERT INTO detalles_orden (orden_id, producto_id, cantidad, precio_unitario) VALUES
      (101, 1, 5, 10.0), (101, 2, 2, 20.0), -- Orden 101: 90.0
      (102, 1, 1, 10.0),                    -- Orden 102: 10.0  -> Total Empresa A: 100.0
      (103, 3, 10, 50.0);                   -- Orden 103: 500.0 -> Total Empresa B: 500.0
    `,
    expectedQuery: "SELECT clientes.nombre, SUM(detalles_orden.cantidad * detalles_orden.precio_unitario) as total_gastado FROM clientes JOIN ordenes ON clientes.id = ordenes.cliente_id JOIN detalles_orden ON ordenes.id = detalles_orden.orden_id GROUP BY clientes.nombre ORDER BY total_gastado DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "Proyecto 2: Sistema Bancario",
    description: "Encontrar transacciones sospechosas usando subconsultas avanzadas.",
    theory: "Un sistema bancario guarda miles de transacciones al día. A veces necesitamos encontrar anomalías. Por ejemplo, transferencias que superan ampliamente el promedio diario de un usuario.",
    task: "Encuentra el `id` y `monto` de las transacciones que sean mayores a 1000. Muestra también el `nombre` del usuario que originó la cuenta destino. Une `transacciones`, `cuentas` y `usuarios`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, usuario_id INTEGER, numero_cuenta TEXT);
      CREATE TABLE transacciones (id INTEGER PRIMARY KEY, cuenta_origen INTEGER, cuenta_destino INTEGER, monto REAL);

      INSERT INTO usuarios (nombre) VALUES ('Alice'), ('Bob'), ('Charlie');
      INSERT INTO cuentas (id, usuario_id, numero_cuenta) VALUES (1, 1, 'C-001'), (2, 2, 'C-002'), (3, 3, 'C-003');
      INSERT INTO transacciones (cuenta_origen, cuenta_destino, monto) VALUES
      (1, 2, 500), (2, 3, 1500), (1, 3, 2000), (3, 1, 100);
    `,
    expectedQuery: "SELECT transacciones.id, transacciones.monto, usuarios.nombre FROM transacciones JOIN cuentas ON transacciones.cuenta_destino = cuentas.id JOIN usuarios ON cuentas.usuario_id = usuarios.id WHERE transacciones.monto > 1000;"
  }
];
