# Ejemplo de desarrollo: Inicio

La ruta /starter usa el layout, el menú y los componentes de Angular Material incluidos en Spike.
Los datos de starter-demo.data.ts son ilustrativos; no representan un servicio de producción.

Para añadir una funcionalidad:
1. Define los modelos y crea un servicio con Angular CLI dentro del módulo correspondiente.
2. Conecta el servicio a la API acordada y contempla carga, error y lista vacía.
3. Reutiliza los componentes de MaterialModule y los estilos de Spike.
4. Agrega una ruta y habilita la opción del menú solo cuando exista su destino.
5. Añade pruebas del comportamiento y ejecuta npm test -- --watch=false --browsers=ChromeHeadless y npm run build.

Los formularios de acceso y registro son ejemplos inactivos. No son un mecanismo de autenticación.
