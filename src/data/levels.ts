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
    title: "3. Ordenando datos (ORDER BY)",
    description: "Uso de la cláusula ORDER BY.",
    theory: "Para ordenar los resultados, usamos `ORDER BY` seguido de la columna. Puedes añadir `ASC` (ascendente) o `DESC` (descendente).\n\n`SELECT * FROM empleados ORDER BY edad DESC;`",
    task: "Selecciona todos los usuarios y ordénalos por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando datos (LIMIT)",
    description: "Uso de la cláusula LIMIT.",
    theory: "Para obtener solo los primeros 'N' resultados, usamos `LIMIT`.\n\n`SELECT * FROM empleados LIMIT 5;`",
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
    title: "6. Funciones agregadas",
    description: "Uso de COUNT, SUM, AVG, MAX, MIN.",
    theory: "Las funciones agregadas operan sobre un conjunto de valores para devolver un único valor escalar.\n\n`SELECT SUM(salario) FROM empleados;`",
    task: "Calcula el precio promedio de todos los productos en la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30);
    `,
    expectedQuery: "SELECT AVG(precio) FROM productos;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Agrupación (GROUP BY)",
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
    id: "lvl2-4",
    level: 2,
    title: "8. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados agrupados.",
    theory: "`HAVING` es como `WHERE`, pero se usa para filtrar registros después de que se hayan agrupado con `GROUP BY`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "9. Creación de Índices",
    description: "Optimiza las consultas con índices.",
    theory: "Un índice acelera las operaciones de búsqueda en una tabla.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\n*Nota: Para que este sistema valide la lección, después de tu CREATE INDEX, ejecuta un SELECT sobre sqlite_master para comprobar que existe.*",
    task: "Crea un índice llamado `idx_usuario_edad` en la columna `edad` de la tabla `usuarios`. Luego, haz un `SELECT name FROM sqlite_master WHERE type='index' AND name='idx_usuario_edad';`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
    `,
    expectedQuery: "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_usuario_edad';"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "10. Transacciones",
    description: "Uso de BEGIN, COMMIT y ROLLBACK.",
    theory: "Las transacciones agrupan múltiples consultas en una sola unidad de trabajo.\n\n`BEGIN TRANSACTION; UPDATE cuenta SET saldo = saldo - 100 WHERE id = 1; COMMIT;`\n\n*Nota: Termina siempre tu respuesta con un SELECT de la tabla afectada para validar el estado final.*",
    task: "Inicia una transacción, actualiza el saldo de la cuenta 1 a 0, y usa COMMIT. Luego, haz un `SELECT * FROM cuentas;`",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (saldo) VALUES (100);
    `,
    expectedQuery: "SELECT * FROM cuentas;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "11. Vistas",
    description: "Crea vistas para simplificar consultas complejas.",
    theory: "Una vista es una tabla virtual basada en el resultado de una sentencia SELECT.\n\n`CREATE VIEW vista_empleados AS SELECT nombre, departamento FROM empleados;`",
    task: "Crea una vista llamada `vista_mayores` con los usuarios que tienen más de 18 años. Luego, haz un `SELECT * FROM vista_mayores;`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Juan', 15), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios WHERE edad > 18;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "12. Subconsultas",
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
    title: "13. CTEs (Common Table Expressions)",
    description: "Uso de WITH para consultas más legibles.",
    theory: "Una CTE permite definir un conjunto de resultados temporal al que se puede hacer referencia dentro de otra consulta.\n\n`WITH VentasTotales AS (SELECT id, SUM(total) as t FROM ventas GROUP BY id) SELECT * FROM VentasTotales WHERE t > 1000;`",
    task: "Usa un CTE llamado `PromedioCat` para calcular el promedio de precios por categoría, y luego selecciona las categorías con un promedio mayor a 50.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, categoria TEXT, precio REAL);
      INSERT INTO productos (categoria, precio) VALUES ('A', 40), ('A', 70), ('B', 20), ('B', 30);
    `,
    expectedQuery: "SELECT categoria FROM productos GROUP BY categoria HAVING AVG(precio) > 50;"
  },
  // Nivel 5: Explorador Libre (Sandbox)
  {
    id: "lvl5-1",
    level: 5,
    title: "Modo Explorador Libre",
    description: "Practica libremente en tu propia base de datos sandbox.",
    theory: "¡Bienvenido al Explorador Libre! Aquí no hay reglas, ni validaciones.\n\nPuedes:\n- Crear tus propias tablas (`CREATE TABLE`)\n- Insertar datos (`INSERT INTO`)\n- Probar cualquier consulta (`SELECT`, `UPDATE`, `DELETE`)\n- Experimentar con índices, vistas y transacciones.\n\nUsa el panel de la izquierda para ver el esquema actual de tu base de datos.",
    task: "¡Crea, inserta y explora sin límites!",
    seed: "",
    expectedQuery: "",
    isFreeExplorer: true
  }
];
