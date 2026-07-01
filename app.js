class Tarea {
  constructor({ id, descripcion, fechaCreacion, estado = 'pendiente', fechaLimite = null }) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = estado;
    this.fechaCreacion = fechaCreacion;
    this.fechaLimite = fechaLimite;
  }

  cambiarEstado(nuevoEstado) {
    const estadosValidos = ['pendiente', 'completada', 'eliminada'];
    if (estadosValidos.includes(nuevoEstado)) {
      this.estado = nuevoEstado;
    }
  }

  eliminar() {
    this.estado = 'eliminada';
  }
}

class GestorTareas {
  constructor() {
    this.tareas = [];
  }

  agregarTarea(tarea) {
    this.tareas.push(tarea);
    this.guardarEnLocalStorage();
  }

  actualizarTarea(id, cambios) {
    const tarea = this.tareas.find((item) => item.id === id);
    if (!tarea) return null;

    Object.assign(tarea, cambios);
    this.guardarEnLocalStorage();
    return tarea;
  }

  eliminarTarea(id) {
    const tarea = this.tareas.find((item) => item.id === id);
    if (tarea) {
      tarea.eliminar();
      this.guardarEnLocalStorage();
    }
  }

  obtenerTareasVisibles() {
    return this.tareas.filter((item) => item.estado !== 'eliminada');
  }

  guardarEnLocalStorage() {
    localStorage.setItem('gestorTareas', JSON.stringify(this.tareas));
  }

  cargarDesdeLocalStorage() {
    const tareasGuardadas = JSON.parse(localStorage.getItem('gestorTareas') || '[]');
    this.tareas = tareasGuardadas.map((tarea) => new Tarea(tarea));
  }
}

const gestor = new GestorTareas();
const taskListElement = document.getElementById('task-list');
const notificationElement = document.getElementById('notification');
const apiMessageElement = document.getElementById('api-message');
const taskForm = document.getElementById('task-form');
const loadStorageButton = document.getElementById('load-storage');
const fetchApiButton = document.getElementById('fetch-api');
const saveApiButton = document.getElementById('save-api');

const mostrarMensaje = (element, mensaje, tipo = 'success') => {
  element.textContent = mensaje;
  element.className = `${element.id === 'notification' ? 'notification' : 'api-message'} ${tipo}`;
  element.classList.remove('hidden');
  setTimeout(() => element.classList.add('hidden'), 2800);
};

const simularRetraso = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const mostrarNotificacionAsync = async (mensaje) => {
  await simularRetraso(2000);
  mostrarMensaje(notificationElement, mensaje, 'success');
};

const generarId = () => `tarea-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const crearTarea = async (descripcion, fechaLimite) => {
  const tarea = new Tarea({
    id: generarId(),
    descripcion,
    estado: 'pendiente',
    fechaCreacion: new Date().toISOString(),
    fechaLimite: fechaLimite || null,
  });

  await simularRetraso(700);
  gestor.agregarTarea(tarea);
  renderizarTareas();
  mostrarNotificacionAsync('Tarea agregada con éxito');
};

const obtenerMensajeTiempoRestante = (fechaLimite) => {
  if (!fechaLimite) return 'Sin fecha límite';

  const diferencia = new Date(fechaLimite) - new Date();
  if (diferencia <= 0) return 'Vencida';

  const dias = Math.floor(diferencia / 86400000);
  const horas = Math.floor((diferencia % 86400000) / 3600000);
  const minutos = Math.floor((diferencia % 3600000) / 60000);
  return `${dias}d ${horas}h ${minutos}m`;
};

const renderizarTareas = () => {
  taskListElement.innerHTML = '';
  gestor.obtenerTareasVisibles().forEach((tarea) => {
    const card = document.createElement('article');
    card.className = 'task-card';

    const estadoLabel = tarea.estado === 'completada' ? 'Completada' : 'Pendiente';
    const fechaCreacion = new Date(tarea.fechaCreacion).toLocaleString();
    const tiempoRestante = obtenerMensajeTiempoRestante(tarea.fechaLimite);

    card.innerHTML = `
      <header>
        <strong>${tarea.descripcion}</strong>
        <span>${estadoLabel}</span>
      </header>
      <p class="meta">Creada: ${fechaCreacion}</p>
      <p class="meta">Límite: ${tarea.fechaLimite ? new Date(tarea.fechaLimite).toLocaleString() : 'No aplica'}</p>
      <p class="meta">Tiempo restante: ${tiempoRestante}</p>
      <div class="actions">
        <button class="secondary" data-action="toggle" data-id="${tarea.id}">${tarea.estado === 'completada' ? 'Reabrir' : 'Completar'}</button>
        <button class="remove" data-action="remove" data-id="${tarea.id}">Eliminar</button>
      </div>
    `;

    taskListElement.appendChild(card);
  });
};

const actualizarEstadoTarea = (id) => {
  const tarea = gestor.tareas.find((item) => item.id === id);
  if (!tarea) return;

  const nuevoEstado = tarea.estado === 'completada' ? 'pendiente' : 'completada';
  gestor.actualizarTarea(id, { estado: nuevoEstado });
  renderizarTareas();
};

const cargarDesdeLocalStorage = () => {
  gestor.cargarDesdeLocalStorage();
  renderizarTareas();
  mostrarMensaje(apiMessageElement, 'Tareas cargadas desde localStorage', 'success');
};

const cargarTareasDesdeApi = async () => {
  try {
    apiMessageElement.classList.add('hidden');
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!response.ok) throw new Error('Error al obtener la API');

    const resultados = await response.json();
    gestor.tareas = resultados.map((item) => new Tarea({
      id: `api-${item.id}`,
      descripcion: item.title,
      estado: item.completed ? 'completada' : 'pendiente',
      fechaCreacion: new Date().toISOString(),
      fechaLimite: null,
    }));
    gestor.guardarEnLocalStorage();
    renderizarTareas();
    mostrarMensaje(apiMessageElement, 'Tareas obtenidas de la API', 'success');
  } catch (error) {
    mostrarMensaje(apiMessageElement, `Error: ${error.message}`, 'error');
  }
};

const guardarTareasEnApi = async () => {
  try {
    apiMessageElement.classList.add('hidden');
    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gestor.tareas),
    });
    if (!response.ok) throw new Error('Error al guardar en API');

    const resultado = await response.json();
    mostrarMensaje(apiMessageElement, `Tareas guardadas en API. ID de respuesta: ${resultado.id}`, 'success');
  } catch (error) {
    mostrarMensaje(apiMessageElement, `Error: ${error.message}`, 'error');
  }
};

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const descripcion = document.getElementById('description').value.trim();
  const fechaLimite = document.getElementById('due-date').value || null;

  if (!descripcion) return;
  await crearTarea(descripcion, fechaLimite);
  taskForm.reset();
});

taskListElement.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.dataset.id;

  if (button.dataset.action === 'toggle') {
    actualizarEstadoTarea(id);
  }

  if (button.dataset.action === 'remove') {
    gestor.eliminarTarea(id);
    renderizarTareas();
  }
});

loadStorageButton.addEventListener('click', cargarDesdeLocalStorage);
fetchApiButton.addEventListener('click', cargarTareasDesdeApi);
saveApiButton.addEventListener('click', guardarTareasEnApi);

window.addEventListener('load', () => {
  gestor.cargarDesdeLocalStorage();
  renderizarTareas();
});
