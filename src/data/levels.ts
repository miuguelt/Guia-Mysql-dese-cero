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
    title: "5. Transacciones (BEGIN, COMMIT)",
    description: "Operaciones seguras con transacciones.",
    theory: "Las transacciones aseguran que una serie de operaciones se completen juntas. Si algo falla, se puede hacer ROLLBACK. Si todo va bien, hacemos COMMIT.\n\n```sql\nBEGIN TRANSACTION;\nUPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;\nUPDATE cuentas SET saldo = saldo + 100 WHERE id = 2;\nCOMMIT;\n```",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), transfiere 50 del cliente 1 al cliente 2, haz `COMMIT;` y luego haz un `SELECT * FROM cuentas;` para ver el resultado final.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, cliente TEXT, saldo REAL);
      INSERT INTO cuentas (cliente, saldo) VALUES ('Ana', 200.0), ('Luis', 50.0);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 50 WHERE id = 1; UPDATE cuentas SET saldo = saldo + 50 WHERE id = 2; COMMIT; SELECT * FROM cuentas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "6. Subconsultas y Optimización",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`\n\nTambién puedes usar `EXPLAIN QUERY PLAN` antes de tu consulta para ver cómo el motor SQLite planea ejecutarla, lo que es clave para optimización.",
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
    title: "7. Mini-Proyecto: Sistema Bancario",
    description: "Aplica tus conocimientos en un caso real.",
    theory: "En este mini-proyecto pondrás a prueba lo aprendido: DDL (crear tablas), DML (insertar y actualizar) y Subconsultas/JOINs.\n\nRecuerda la importancia de la integridad de los datos en sistemas financieros.",
    task: "Crea una tabla `transferencias` (id, origen_id, destino_id, monto), inserta una transferencia de 100 de Ana (id 1) a Carlos (id 2) y haz un SELECT de las transferencias uniendo la tabla `usuarios` para ver los nombres.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO usuarios (nombre) VALUES ('Ana'), ('Carlos');
    `,
    expectedQuery: "CREATE TABLE transferencias (id INTEGER PRIMARY KEY, origen_id INTEGER, destino_id INTEGER, monto REAL); INSERT INTO transferencias (origen_id, destino_id, monto) VALUES (1, 2, 100.0); SELECT t.id, u1.nombre as origen, u2.nombre as destino, t.monto FROM transferencias t JOIN usuarios u1 ON t.origen_id = u1.id JOIN usuarios u2 ON t.destino_id = u2.id;"
  },
  {
    id: "lvl4-3",
    level: 4,
    title: "8. Explorador Libre",
    description: "Crea y experimenta libremente con tu propia base de datos.",
    theory: "¡Has llegado al final de tu entrenamiento! Ahora tienes un entorno sandbox completo para ti solo.\n\nPuedes crear tablas, insertar datos, crear índices, usar vistas y probar cualquier cosa que imagines.\n\nUsa el panel 'Esquema de la Base de Datos' para ver cómo evoluciona tu diseño.",
    task: "¡Este es el modo libre! Ejecuta cualquier consulta SQL válida. Observa cómo cambia el esquema cuando creas nuevas tablas.",
    seed: `
      -- Entorno completamente limpio
    `,
    expectedQuery: "SELECT 'Modo Libre' as Status;",
    isFreeExplorer: true
  }
];
