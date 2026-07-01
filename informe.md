# Informe del proyecto: Gestor de Tareas

## Objetivo
Implementar una aplicación de tareas con JavaScript orientado a objetos, funciones asincrónicas y consumo de APIs.

## Estructura de clases
- `Tarea`: representa una tarea con `id`, `descripcion`, `estado`, `fechaCreacion` y `fechaLimite`.
- `GestorTareas`: administra una lista de tareas, permite agregar, actualizar, eliminar y guardar en `localStorage`.

## Funcionalidades implementadas
- Agregar tareas con retraso simulado usando `Promise` y `setTimeout`.
- Notificación emergente luego de 2 segundos al agregar una tarea.
- Cambiar el estado de la tarea entre `pendiente` y `completada`.
- Eliminar tareas marcándolas como `eliminada`.
- Mostrar temporizador de tiempo restante para la fecha límite de cada tarea.
- Guardar y cargar tareas desde `localStorage`.
- Obtener tareas desde una API externa (`jsonplaceholder.typicode.com`).
- Enviar las tareas a una API con `POST` y manejar errores con `try/catch`.

## Tecnologías usadas
- JavaScript ES6+: clases, `const`, `let`, `arrow functions`, `async/await`, `destructuring`, `template literals`.
- `fetch` para consumo de APIs.
- `localStorage` para persistencia en el navegador.

## Entrega
- `index.html`: interfaz de usuario.
- `styles.css`: diseño básico y responsivo.
- `app.js`: lógica de la aplicación.
- `informe.md`: explicación breve del código.

## Instrucciones de uso
1. Abrir `index.html` en el navegador.
2. Crear tareas usando el formulario.
3. Pulsar "Cargar desde localStorage" para recuperar tareas guardadas.
4. Pulsar "Obtener tareas desde API" para cargar ejemplos externos.
5. Pulsar "Guardar tareas en API" para simular envío a un servidor.
