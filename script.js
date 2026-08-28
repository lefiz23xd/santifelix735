document.addEventListener('DOMContentLoaded', () => {
    const lista = document.getElementById('lista-solicitudes');
    const contador = document.getElementById('contador-solicitudes');
    const textareas = document.querySelectorAll('.celda-texto');

    // Referencias del panel rectangular lateral de consultas (Derecha)
    const listaConsultas = document.getElementById('lista-consultas');
    const contadorConsultas = document.getElementById('contador-consultas');

    // 1. GESTIÓN DE PERSISTENCIA DE LAS CAJAS DE LA TABLA
    function cargarTextareas() {
        const savedTextareas = JSON.parse(localStorage.getItem('horarios_tutorias_textos')) || {};
        textareas.forEach((ta, index) => {
            if (savedTextareas[index] !== undefined) {
                ta.value = savedTextareas[index];
            }
            ta.removeEventListener('input', guardarHandler);
            ta.addEventListener('input', guardarHandler);
        });
        actualizarOpcionesCasillas();
    }

    function guardarHandler() {
        const savedTextareas = {};
        textareas.forEach((ta, index) => {
            savedTextareas[index] = ta.value;
        });
        localStorage.setItem('horarios_tutorias_textos', JSON.stringify(savedTextareas));
        actualizarOpcionesCasillas();
    }

    // 2. CARGAR Y RENDERIZAR SOLICITUDES DE TUTORÍAS (SIN TEXTOS FIJOS MOLESTOS)
    function cargarSolicitudes() {
        const solicitudes = JSON.parse(localStorage.getItem('solicitudes_tutorias')) || [];
        
        // FILTRAR: Solo manejamos tutorías aquí, las consultas no participan en la tabla ni en esta lista
        const tutorias = solicitudes.filter(sol => sol.tipo !== 'Consulta');

        if (!lista) return;
        lista.innerHTML = '';

        if (tutorias.length === 0) {
            lista.innerHTML = `
                <li class="list-group-item text-muted text-center" id="sin-solicitudes">
                    No hay solicitudes de tutorías pendientes.
                </li>`;
            if (contador) contador.textContent = '0';
            actualizarOpcionesCasillas();
            return;
        }

        tutorias.forEach(sol => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-start';
            
            // Se eliminó el texto "Solicitud para el día:", ahora se muestra limpio con su fecha o detalle
            li.innerHTML = `
                <div class="ms-2 me-auto">
                    <div class="fw-bold">${sol.nombre} — <small class="text-muted">${sol.materia}</small></div>
                    <strong>${sol.detalle || ''}</strong>
                </div>
                <button class="btn btn-sm btn-outline-success ms-2 btn-marcar-leida" data-id="${sol.id}">
                    Marcar como leída
                </button>
            `;
            lista.appendChild(li);
        });

        if (contador) contador.textContent = tutorias.length;
        actualizarOpcionesCasillas();
    }

    // 3. MOSTRAR OPCIONES DE TUTORÍAS EN LAS CASILLAS LIBRES DE LA TABLA
    function actualizarOpcionesCasillas() {
        const solicitudes = JSON.parse(localStorage.getItem('solicitudes_tutorias')) || [];
        const tutorias = solicitudes.filter(sol => sol.tipo !== 'Consulta');

        textareas.forEach((ta) => {
            const td = ta.parentElement;
            
            const selectorPrevio = td.querySelector('.opciones-solicitud-container');
            if (selectorPrevio) {
                selectorPrevio.remove();
            }

            if (ta.value.trim() === '' && tutorias.length > 0) {
                const opcionesDiv = document.createElement('div');
                opcionesDiv.className = 'opciones-solicitud-container mt-1';
                opcionesDiv.innerHTML = `<small class="text-primary d-block mb-1" style="font-size: 0.75rem;">Añadir tutoría:</small>`;

                tutorias.forEach(sol => {
                    const btnOpcion = document.createElement('button');
                    btnOpcion.type = 'button';
                    btnOpcion.className = 'btn btn-outline-secondary btn-sm d-block w-100 mb-1 text-truncate';
                    btnOpcion.style.fontSize = '0.7rem';
                    btnOpcion.textContent = `${sol.nombre} (${sol.materia})`;
                    
                    btnOpcion.addEventListener('click', () => {
                        ta.value = `Docente: ${sol.nombre}\nMateria: ${sol.materia}\nHorario de entrada: ${sol.detalle}`;
                        
                        guardarHandler();

                        let actualizadas = JSON.parse(localStorage.getItem('solicitudes_tutorias')) || [];
                        actualizadas = actualizadas.filter(s => s.id !== sol.id);
                        localStorage.setItem('solicitudes_tutorias', JSON.stringify(actualizadas));

                        cargarSolicitudes();
                    });

                    opcionesDiv.appendChild(btnOpcion);
                });

                td.appendChild(opcionesDiv);
            }
        });
    }

    // 4. CARGAR Y GESTIONAR LOS ESTUDIANTES CITADOS EN EL RECTÁNGULO LATERAL DERECHO
    function cargarConsultas() {
        // Cambiamos la clave para que lea los estudiantes que vienen desde Primer Año
        const solicitudes = JSON.parse(localStorage.getItem('estudiantes_citados_tutorias')) || [];
        
        if (!listaConsultas) return;

        // Cambiar dinámicamente el título "Pendiente en tutoria" por "Estudiantes citados"
        const cardHeaderTitle = document.querySelector('.card-header h5');
        if (cardHeaderTitle) {
            cardHeaderTitle.textContent = "Estudiantes citados";
        }

        listaConsultas.innerHTML = '';

        if (solicitudes.length === 0) {
            listaConsultas.innerHTML = `<p class="text-muted text-center small my-auto">No hay estudiantes citados.</p>`;
            if (contadorConsultas) contadorConsultas.textContent = '0';
            return;
        }

        solicitudes.forEach(sol => {
            const divItem = document.createElement('div');
            divItem.className = 'border-bottom pb-2 mb-2';
            divItem.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong class="text-dark small">${sol.nombre}</strong> <span class="badge bg-secondary" style="font-size: 0.65rem;">${sol.materia}</span>
                        <p class="mb-1 mt-1 small bg-light p-2 rounded text-muted">${sol.detalle}</p>
                    </div>
                    <button class="btn btn-sm btn-outline-success btn-marcar-consulta ms-1" data-id="${sol.id}" style="font-size: 0.7rem;" title="Marcar como atendido">✔</button>
                </div>
            `;
            listaConsultas.appendChild(divItem);
        });

        if (contadorConsultas) contadorConsultas.textContent = solicitudes.length;
    }

    // Evento para procesar/eliminar estudiante citado desde el rectángulo lateral derecho
    if (listaConsultas) {
        listaConsultas.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-marcar-consulta')) {
                const idEliminar = Number(event.target.getAttribute('data-id'));
                let solicitudes = JSON.parse(localStorage.getItem('estudiantes_citados_tutorias')) || [];
                solicitudes = solicitudes.filter(sol => sol.id !== idEliminar);
                localStorage.setItem('estudiantes_citados_tutorias', JSON.stringify(solicitudes));
                cargarConsultas();
            }
        });
    }

    // Inicializar funciones al cargar la subpágina
    cargarTextareas();
    cargarSolicitudes();
    cargarConsultas();
});








document.addEventListener('DOMContentLoaded', () => {
    // Seleccionamos todos los contenedores de estudiantes en la vista de primer año
    const estudiantesElements = document.querySelectorAll('.estudiante');

    estudiantesElements.forEach(estudianteDiv => {
        const checkbox = estudianteDiv.querySelector('input[type="checkbox"]');
        const nombreSpan = estudianteDiv.querySelector('.nombre');
        
        if (checkbox && nombreSpan) {
            const nombreEstudiante = nombreSpan.textContent.trim();
            const cursoEstudiante = "Primer año"; // Curso predeterminado según la vista

            // Recuperar estado previo del localStorage si ya estaba marcado
            let citados = JSON.parse(localStorage.getItem('estudiantes_citados_tutorias')) || [];
            const yaCitado = citados.some(e => e.nombre === nombreEstudiante);
            checkbox.checked = yaCitado;

            // Escuchar el cambio en el checkbox
            checkbox.addEventListener('change', () => {
                let currentCitados = JSON.parse(localStorage.getItem('estudiantes_citados_tutorias')) || [];

                if (checkbox.checked) {
                    // Agregar estudiante con id único, nombre y curso
                    const nuevoCitado = {
                        id: Date.now() + Math.random(),
                        nombre: nombreEstudiante,
                        materia: cursoEstudiante,
                        detalle: "Citado desde listado de primer año",
                        tipo: 'Consulta' // Usamos 'Consulta' o una clave compatible con tu lógica lateral
                    };
                    currentCitados.push(nuevoCitado);
                } else {
                    // Remover si se desmarca
                    currentCitados = currentCitados.filter(e => e.nombre !== nombreEstudiante);
                }

                localStorage.setItem('estudiantes_citados_tutorias', JSON.stringify(currentCitados));
            });
        }
    });
});