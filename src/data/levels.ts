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
    title: "1. ¿Qué es una BD?",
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
    title: "2. Filtrando (WHERE)",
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
    description: "Uso de ORDER BY y LIMIT.",
    theory: "Puedes ordenar los resultados con `ORDER BY columna ASC|DESC` y limitar la cantidad con `LIMIT número`.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 5;`",
    task: "Selecciona los 2 usuarios más jóvenes, ordenados por edad de menor a mayor.",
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
    title: "6. Funciones Agregadas",
    description: "Uso de SUM, AVG, MAX, MIN.",
    theory: "Las funciones agregadas realizan un cálculo sobre un conjunto de valores y devuelven un solo valor.\n\n`SELECT MAX(salario) FROM empleados;`",
    task: "Calcula el precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT AVG(precio) FROM productos;"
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
    title: "8. Creación de Índices",
    description: "Mejora el rendimiento de las consultas creando un índice.",
    theory: "Los índices se usan para encontrar datos más rápido. Para probar esto, crea un índice y luego selecciona todos los datos.\n\nNota: Nuestra validación requiere un SELECT al final.\n`CREATE INDEX idx_nombre ON usuarios(nombre); SELECT * FROM usuarios;`",
    task: "Crea un índice llamado `idx_cat` en la columna `categoria` de la tabla `productos`. Luego ejecuta `SELECT * FROM productos;` para pasar la validación.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Tech'), ('Raton', 'Tech'), ('Silla', 'Hogar');
    `,
    expectedQuery: "CREATE INDEX idx_cat ON productos(categoria); SELECT * FROM productos;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "9. Vistas (Views)",
    description: "Consultas guardadas como tablas virtuales.",
    theory: "Una vista es el resultado de una consulta guardado. Simplifica consultas complejas.\n\n`CREATE VIEW vista_empleados AS SELECT nombre FROM empleados; SELECT * FROM vista_empleados;`",
    task: "Crea una vista `vista_tech` que seleccione solo los productos de la categoría 'Tech'. Luego ejecuta `SELECT * FROM vista_tech;`",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Tech'), ('Raton', 'Tech'), ('Silla', 'Hogar');
    `,
    expectedQuery: "CREATE VIEW vista_tech AS SELECT * FROM productos WHERE categoria = 'Tech'; SELECT * FROM vista_tech;"
  },
  // Nivel 4: Maestro (Mini-Projects)
  {
    id: "lvl4-1",
    level: 4,
    title: "10. Mini-Proyecto: Ventas",
    description: "Analiza el sistema de ventas con múltiples JOINS y agregaciones.",
    theory: "En el mundo real, tendrás que unir 3 o más tablas para obtener información valiosa de negocio.\n\nEj: Unir Clientes, Pedidos y Detalles_Pedido.",
    task: "Muestra el nombre del cliente y el total gastado por cada uno (suma del precio * cantidad de los detalles de sus pedidos), ordenado de mayor a menor gasto.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE detalles (id INTEGER PRIMARY KEY, pedido_id INTEGER, precio REAL, cantidad INTEGER);

      INSERT INTO clientes (nombre) VALUES ('Empresa A'), ('Empresa B');
      INSERT INTO pedidos (id, cliente_id) VALUES (1, 1), (2, 2), (3, 1);
      INSERT INTO detalles (pedido_id, precio, cantidad) VALUES (1, 100, 2), (1, 50, 1), (2, 300, 1), (3, 10, 5);
    `,
    expectedQuery: "SELECT clientes.nombre, SUM(detalles.precio * detalles.cantidad) as total_gastado FROM clientes JOIN pedidos ON clientes.id = pedidos.cliente_id JOIN detalles ON pedidos.id = detalles.pedido_id GROUP BY clientes.nombre ORDER BY total_gastado DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "11. Mini-Proyecto: Banco",
    description: "Uso de transacciones (simuladas) y saldos.",
    theory: "Los sistemas bancarios requieren consistencia. Aunque aquí no evaluaremos el COMMIT directamente, practicaremos calculando saldos consolidados.\n\nUn saldo es la suma de depósitos menos retiros.",
    task: "Calcula el saldo final de cada cuenta. Tienes una tabla `cuentas` y otra `transacciones` con cantidad (positiva o negativa). Muestra `cuenta_id` y el `saldo_final`.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT);
      CREATE TABLE transacciones (id INTEGER PRIMARY KEY, cuenta_id INTEGER, cantidad REAL);

      INSERT INTO cuentas (titular) VALUES ('Alice'), ('Bob');
      INSERT INTO transacciones (cuenta_id, cantidad) VALUES (1, 1000), (1, -200), (2, 500), (1, 50), (2, -500);
    `,
    expectedQuery: "SELECT cuenta_id, SUM(cantidad) as saldo_final FROM transacciones GROUP BY cuenta_id;"
  }
];
