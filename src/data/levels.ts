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
    title: "3. Creando Tablas (CREATE TABLE)",
    description: "Aprende a crear tus propias tablas y definir sus columnas.",
    theory: "Podemos crear nuevas tablas con `CREATE TABLE`. Debemos especificar el nombre y el tipo de dato para cada columna.\n\n`CREATE TABLE vehiculos (id INTEGER, marca TEXT);`\n\n*(Recuerda ejecutar un SELECT al final para verificar que se creó)*",
    task: "Crea una tabla llamada `mascotas` con columnas `id` (INTEGER) y `nombre` (TEXT). Luego haz un SELECT de la tabla.",
    seed: "",
    expectedQuery: "CREATE TABLE mascotas (id INTEGER, nombre TEXT); SELECT * FROM mascotas;"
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
    title: "5. Mini Proyecto: Sistema Académico",
    description: "Obtén información cruzando alumnos y sus notas.",
    theory: "En este mini proyecto usarás todo lo aprendido. Tienes `alumnos` y `calificaciones`. Recuerda filtrar con WHERE y unir con JOIN.",
    task: "Muestra el `nombre` del alumno y su `nota`, solo para aquellos con nota mayor a 7.",
    seed: `
      CREATE TABLE alumnos (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE calificaciones (id INTEGER PRIMARY KEY, alumno_id INTEGER, nota INTEGER);
      INSERT INTO alumnos (nombre) VALUES ('Juan'), ('Maria'), ('Pedro');
      INSERT INTO calificaciones (alumno_id, nota) VALUES (1, 5), (2, 9), (3, 8);
    `,
    expectedQuery: "SELECT alumnos.nombre, calificaciones.nota FROM alumnos JOIN calificaciones ON alumnos.id = calificaciones.alumno_id WHERE calificaciones.nota > 7;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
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
    id: "lvl3-2",
    level: 3,
    title: "7. Mini Proyecto: Inventario",
    description: "Suma los precios del inventario por categoría.",
    theory: "Podemos usar funciones como `SUM()` combinadas con `GROUP BY`.",
    task: "Muestra la categoría y la suma de precios de esa categoría en la tabla `inventario`.",
    seed: `
      CREATE TABLE inventario (id INTEGER PRIMARY KEY, producto TEXT, categoria TEXT, precio REAL);
      INSERT INTO inventario (producto, categoria, precio) VALUES ('A', 'Ropa', 20), ('B', 'Ropa', 30), ('C', 'Hogar', 50);
    `,
    expectedQuery: "SELECT categoria, SUM(precio) FROM inventario GROUP BY categoria;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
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
    id: "lvl4-2",
    level: 4,
    title: "9. Explorador Libre",
    description: "Modo sandbox para probar lo que quieras.",
    theory: "Aquí no hay reglas ni validaciones estrictas. Crea tablas, inserta datos, une, agrupa. ¡Eres el Maestro de SQL!",
    task: "Experimenta con todo lo aprendido. Ejecuta cualquier consulta que desees.",
    seed: ``,
    expectedQuery: "SELECT 1;",
    isFreeExplorer: true
  }
];
