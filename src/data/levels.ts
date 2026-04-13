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
    description: "Ordenando el conjunto de resultados.",
    theory: "La cláusula `ORDER BY` se utiliza para ordenar el conjunto de resultados en orden ascendente (ASC) o descendente (DESC).\n\n`SELECT * FROM empleados ORDER BY edad DESC;`",
    task: "Selecciona todos los usuarios y ordénalos por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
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
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "6. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos. Recuerda, necesitas hacer una subconsulta con `(select ...)`",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "7. Creando Índices",
    description: "Crear un índice para mejorar el rendimiento de búsqueda.",
    theory: "Los índices se usan para encontrar datos más rápidamente en las tablas. La creación de índices no se ve reflejada en los resultados de consultas SELECT convencionales, pero sí en el rendimiento.\n\n`CREATE INDEX idx_nombre ON empleados (nombre);`\n\nEn este ejercicio, crea el índice en la base de datos y al final, ejecuta un SELECT sobre la tabla 'empleados'.",
    task: "Crea un índice llamado `idx_apellido` sobre la columna `apellido` de la tabla `empleados`. Para pasar este reto, escribe ambas consultas separadas por ';' y finaliza con `SELECT * FROM empleados;`.",
    seed: `
      CREATE TABLE empleados (id INTEGER PRIMARY KEY, nombre TEXT, apellido TEXT);
      INSERT INTO empleados (nombre, apellido) VALUES ('Ana', 'Perez'), ('Luis', 'Gomez');
    `,
    expectedQuery: "CREATE INDEX idx_apellido ON empleados (apellido); SELECT * FROM empleados;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "8. Transacciones (TCL)",
    description: "Control de transacciones en la base de datos.",
    theory: "Las transacciones agrupan una serie de operaciones. Se confirman con `COMMIT` o se revienrten con `ROLLBACK`. Empiezan con `BEGIN TRANSACTION;`.\n\nPara superar el validador automático, el último comando siempre debe devolver los datos de la tabla resultante.",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta un nuevo usuario ('Pedro', 40) en `usuarios`, haz un `COMMIT;` y termina con un `SELECT * FROM usuarios;`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25);
    `,
    expectedQuery: "BEGIN TRANSACTION; INSERT INTO usuarios (nombre, edad) VALUES ('Pedro', 40); COMMIT; SELECT * FROM usuarios;"
  },
  {
    id: "lvl4-free",
    level: 4,
    title: "9. Sandbox: Explorador Libre",
    description: "Entorno de experimentación para crear tablas, vistas y realizar todo tipo de consultas SQL libremente.",
    theory: "Este es el modo 'Explorador Libre'. Aquí no hay validaciones restrictivas. Puedes experimentar con CREATE TABLE, INSERT, UPDATE, DELETE, y vistas. Observa cómo el visualizador de esquema en tiempo real actualiza la estructura de las tablas de la base de datos a medida que haces cambios.",
    task: "Explora libremente: Crea una tabla, inserta algunos registros y luego haz un SELECT. ¡El esquema se actualizará automáticamente!",
    seed: `
      CREATE TABLE sandbox_demo (id INTEGER PRIMARY KEY, mensaje TEXT);
      INSERT INTO sandbox_demo (mensaje) VALUES ('¡Bienvenido al modo sandbox libre!');
    `,
    expectedQuery: "",
    isFreeExplorer: true
  }
];
