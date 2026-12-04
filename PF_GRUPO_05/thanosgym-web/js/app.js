
const API_URL = "http://localhost:8080/api/v1/auth/login";

// Identificamos los elementos que existen en cada página.
const botonAcceso = document.getElementById("btnAcceso");
const botonCerrarSesion = document.getElementById("btnCerrarSesion");

// =====================================================
// FUNCIONES COMPARTIDAS
// =====================================================

function obtenerToken() {
  return sessionStorage.getItem("thanosgymToken");
}

function limpiarSesion() {
  sessionStorage.removeItem("thanosgymToken");
  sessionStorage.removeItem("thanosgymUsuario");
  sessionStorage.removeItem("thanosgymRol");
}

// =====================================================
// PÁGINA 1: INDEX.HTML - INICIO DE SESIÓN
// =====================================================

function configurarInicioSesion() {
  // Si ya existe una sesión, entramos directamente al panel.
  if (obtenerToken()) {
    window.location.replace("panel.html");
    return;
  }

  if (!botonAcceso) return;

  // Creamos el formulario de inicio de sesión.
  const modal = document.createElement("dialog");
  modal.id = "modalAcceso";

  modal.innerHTML = `
    <form id="formAcceso">
      <h2>Iniciar sesión</h2>
      <p>Ingresa tus credenciales de TNTGym.</p>

      <label for="usuario">Usuario</label>
      <input
        type="text"
        id="usuario"
        name="usuario"
        placeholder="Tu usuario"
        autocomplete="username"
        required
      />

      <label for="password">Contraseña</label>
      <input
        type="password"
        id="password"
        name="password"
        placeholder="Tu contraseña"
        autocomplete="current-password"
        required
      />

      <p id="mensajeAcceso" role="status" aria-live="polite"></p>

      <div class="acciones-acceso">
        <button type="submit" id="btnEnviarAcceso">
          Entrar
        </button>
        <button type="button" id="btnCancelarAcceso">
          Cancelar
        </button>
      </div>
    </form>
  `;

  document.body.appendChild(modal);

// Estilos del formulario.
const estilos = document.createElement("style");

estilos.textContent = `
    #modalAcceso {
        width: min(90%, 410px);
        max-width: 410px;
        box-sizing: border-box;
        border: 1px solid rgba(184, 243, 74, 0.45);
        border-radius: 18px;
        padding: 36px;
        background: linear-gradient(
            145deg,
            #1c211c,
            #111412 75%
        );
        color: #f5f5f5;
        box-shadow: 0 20px 65px rgba(0, 0, 0, 0.65);
    }

    #modalAcceso::backdrop {
        background: rgba(0, 0, 0, 0.82);
        backdrop-filter: blur(6px);
    }

    #formAcceso {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    #formAcceso h2 {
        margin: 0 0 4px;
        color: #b8f34a;
        font-size: 28px;
        text-align: center;
    }

    #formAcceso > p:not(#mensajeAcceso) {
        margin: 0 0 18px;
        color: #b7b8c0;
        text-align: center;
        font-size: 14px;
    }

    #formAcceso label {
        margin-top: 7px;
        color: #e8e8e8;
        font-size: 14px;
        font-weight: 600;
    }

    #formAcceso input {
        box-sizing: border-box;
        width: 100%;
        padding: 14px;
        border: 1px solid #424a40;
        border-radius: 8px;
        outline: none;
        background: #202520;
        color: white;
        font: inherit;
        transition: border-color 0.25s, box-shadow 0.25s;
    }

    #formAcceso input::placeholder {
        color: #858b83;
    }

    #formAcceso input:focus {
        border-color: #b8f34a;
        box-shadow: 0 0 0 3px rgba(184, 243, 74, 0.12);
    }

    .acciones-acceso {
        display: flex;
        gap: 12px;
        margin-top: 18px;
    }

    .acciones-acceso button {
        flex: 1;
        padding: 13px 14px;
        border: 0;
        border-radius: 8px;
        font-size: 14px;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.2s, background 0.2s;
    }

    #btnEnviarAcceso {
        background: #b8f34a;
        color: #151710;
    }

    #btnEnviarAcceso:hover {
        background: #c9ff60;
        transform: translateY(-2px);
    }

    #btnCancelarAcceso {
        border: 1px solid #50564d;
        background: #292e29;
        color: #eeeeee;
    }

    #btnCancelarAcceso:hover {
        background: #383e37;
    }

    .acciones-acceso button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
    }

    #mensajeAcceso {
        min-height: 18px;
        margin: 4px 0;
        color: #b8f34a;
        font-size: 13px;
        overflow-wrap: anywhere;
    }

    @media (max-width: 480px) {
        #modalAcceso {
            padding: 26px 22px;
        }
    }
`;

document.head.appendChild(estilos);

  const formulario = document.getElementById("formAcceso");
  const mensaje = document.getElementById("mensajeAcceso");
  const botonEnviar = document.getElementById("btnEnviarAcceso");
  const botonCancelar = document.getElementById("btnCancelarAcceso");

  // Abrir el formulario.
  botonAcceso.addEventListener("click", () => {
    formulario.reset();
    mensaje.textContent = "";
    botonEnviar.disabled = false;
    botonEnviar.textContent = "Entrar";

    modal.showModal();
  });

  // Cerrar el formulario sin iniciar sesión.
  botonCancelar.addEventListener("click", () => {
    modal.close();
  });

  // Enviar las credenciales al servicio de autenticación.
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value;

    mensaje.textContent = "Verificando credenciales...";
    botonEnviar.disabled = true;
    botonEnviar.textContent = "Ingresando...";

    try {
      const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          usuario,
          password
        })
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          datos.message ||
          datos.mensaje ||
          `El servidor respondió con el código ${respuesta.status}.`
        );
      }

      if (!datos.token) {
        throw new Error(
          "El servicio respondió, pero no encontramos el token de acceso."
        );
      }

      // Guardar los datos de la sesión.
      sessionStorage.setItem("thanosgymToken", datos.token);
      sessionStorage.setItem(
        "thanosgymUsuario",
        datos.nombre || usuario
      );
      sessionStorage.setItem("thanosgymRol", datos.rol || "");

      // Entrar al panel después de iniciar sesión correctamente.
      window.location.href = "panel.html";

    } catch (error) {
      console.error("Error de inicio de sesión:", error);

      if (error instanceof TypeError) {
        mensaje.textContent =
          "No se pudo conectar con el servicio. Verifica que los servicios estén ejecutándose y revisa CORS en el API Gateway.";
      } else {
        mensaje.textContent = error.message;
      }

    } finally {
      botonEnviar.disabled = false;
      botonEnviar.textContent = "Entrar";
    }
  });
}
// =====================================================
// PÁGINA 2: PANEL.HTML - SESIÓN Y NAVEGACIÓN
// =====================================================

function configurarPanel() {
  const token = obtenerToken();

  // No permitimos entrar al panel sin una sesión guardada.
  if (!token) {
    window.location.replace("index.html");
    return;
  }

  const usuario = sessionStorage.getItem("thanosgymUsuario") || "Usuario";
  const rol = sessionStorage.getItem("thanosgymRol") || "No especificado";
  // Mostrar la gestión de usuarios únicamente al administrador.
    const enlaceUsuarios = document.getElementById("enlaceUsuarios");
    const tarjetaUsuarios = document.getElementById("tarjetaUsuarios");
    const enlaceAuditoria = document.getElementById("enlaceAuditoria");
    const tarjetaAuditoria = document.getElementById("tarjetaAuditoria");
    const esAdministrador = rol.trim().toUpperCase() === "ADMIN";

    if (enlaceUsuarios) {
        enlaceUsuarios.hidden = !esAdministrador;
    }

    if (tarjetaUsuarios) {
        tarjetaUsuarios.hidden = !esAdministrador;
    }
    if (enlaceAuditoria) {
        enlaceAuditoria.hidden = !esAdministrador;
    }

    if (tarjetaAuditoria) {
        tarjetaAuditoria.hidden = !esAdministrador;
    }
    // Mostrar quién inició sesión junto al botón de cierre.
    const encabezado = document.querySelector(".encabezado");

    if (encabezado) {
        const accionesEncabezado = encabezado.querySelector(".acciones-encabezado");

        if (accionesEncabezado) {
            let informacionSesion = document.getElementById("informacionSesion");

            if (!informacionSesion) {
                informacionSesion = document.createElement("div");
                informacionSesion.id = "informacionSesion";
                informacionSesion.className = "informacion-sesion";
            }

            informacionSesion.textContent = `Sesión: ${usuario} | Rol: ${rol}`;

            accionesEncabezado.prepend(informacionSesion);
        }
    }


    // Cerrar sesión.
    if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", () => {
        // Registrar la actividad antes de borrar los datos de sesión.
        registrarActividad("Cierre de sesión", "Sesión finalizada");

        limpiarSesion();
        window.location.replace("index.html");
    });
    }
}

async function configurarMembresias() {
  const token = obtenerToken();

  // No se puede abrir esta página sin una sesión.
  if (!token) {
    window.location.replace("index.html");
    return;
  }

  const estado = document.getElementById("estadoMembresias");
  const lista = document.getElementById("listaMembresias");

  // Mostrar el usuario que inició sesión.
  const usuario = sessionStorage.getItem("thanosgymUsuario") || "Usuario";
  const rol = sessionStorage.getItem("thanosgymRol") || "No especificado";
  const encabezado = document.querySelector(".encabezado");
    
    const esAdministrador = rol.toUpperCase() === "ADMIN";
    // Mostrar el enlace de Usuarios solo al administrador.
    const enlaceUsuarios = document.getElementById("enlaceUsuarios");

    if (enlaceUsuarios) {
        enlaceUsuarios.hidden = !esAdministrador;
    }

    const botonNuevoPlan = document.getElementById("btnNuevoPlan");

    if (esAdministrador && botonNuevoPlan) {
        botonNuevoPlan.hidden = false;
    }

    // Referencias al formulario de administración.
    const modalPlan = document.getElementById("modalPlan");
    const formularioPlan = document.getElementById("formPlan");
    const tituloModalPlan = document.getElementById("tituloModalPlan");
    const estadoFormularioPlan = document.getElementById("estadoFormularioPlan");
    const botonCancelarPlan = document.getElementById("btnCancelarPlan");
    const botonGuardarPlan = document.getElementById("btnGuardarPlan");
    const campoIdPlan = document.getElementById("idPlan");
    // Controlar si el formulario registra o edita un plan.
    let modoEdicionPlan = false;
    let idPlanOriginal = "";
    // Referencias al modal de confirmación de estado.
    const modalConfirmacionPlan = document.getElementById("modalConfirmacionPlan");
    const tituloConfirmacionPlan = document.getElementById("tituloConfirmacionPlan");
    const mensajeConfirmacionPlan = document.getElementById("mensajeConfirmacionPlan");
    const botonCancelarEstadoPlan = document.getElementById("btnCancelarEstadoPlan");
    const botonConfirmarEstadoPlan = document.getElementById("btnConfirmarEstadoPlan");

    // Guardar temporalmente el plan y el estado que se desea aplicar.
    let planPendienteEstado = null;
    // Abrir el formulario para registrar un nuevo plan.
    if (esAdministrador && botonNuevoPlan && modalPlan) {
        botonNuevoPlan.addEventListener("click", () => {
            formularioPlan.reset();

            // Activar el modo de registro.
            modoEdicionPlan = false;
            idPlanOriginal = "";

            campoIdPlan.disabled = false;

            tituloModalPlan.textContent = "Registrar nuevo plan";
            botonGuardarPlan.textContent = "Guardar plan";
            estadoFormularioPlan.textContent = "";

            modalPlan.showModal();
        });
    }

    // Cerrar el formulario sin guardar cambios.
    if (botonCancelarPlan && modalPlan) {
        botonCancelarPlan.addEventListener("click", () => {
            modalPlan.close();
        });
    }

    // Cancelar el cambio de estado del plan.
    if (botonCancelarEstadoPlan && modalConfirmacionPlan) {
        botonCancelarEstadoPlan.addEventListener("click", () => {
            planPendienteEstado = null;
            modalConfirmacionPlan.close();
        });
    }

    // Confirmar la activación o desactivación del plan.
    if (botonConfirmarEstadoPlan && modalConfirmacionPlan) {
        botonConfirmarEstadoPlan.addEventListener("click", async () => {
            if (!planPendienteEstado) {
                return;
            }

            const plan = planPendienteEstado;
            const nuevoEstado = !plan.activo;

            botonConfirmarEstadoPlan.disabled = true;

            try {
                const respuesta = await fetch(
                    `http://localhost:8080/api/v1/membresias/planes/${encodeURIComponent(plan.idPlan)}/estado`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            activo: nuevoEstado
                        })
                    }
                );

                if (respuesta.status === 401 || respuesta.status === 403) {
                    limpiarSesion();
                    window.location.replace("index.html");
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error(
                        `El servidor respondió con el código ${respuesta.status}.`
                    );
                }
                // Registrar la activación o desactivación del plan.
                registrarActividad(
                    nuevoEstado ? "Activación de plan" : "Desactivación de plan",
                    `Plan: ${plan.nombre}`
                );
                // Cerrar el modal y limpiar el plan pendiente.
                modalConfirmacionPlan.close();
                planPendienteEstado = null;

                // Mostrar notificación de éxito.
                const notificacion = document.createElement("div");
                notificacion.className = "notificacion-membresia";
                notificacion.textContent = nuevoEstado
                    ? "¡El plan se activó correctamente!"
                    : "¡El plan se desactivó correctamente!";

                document.body.appendChild(notificacion);

                requestAnimationFrame(() => {
                    notificacion.classList.add("visible");
                });

                setTimeout(() => {
                    window.location.reload();
                }, 500);

            } catch (error) {
                console.error("Error al cambiar el estado del plan:", error);

                mensajeConfirmacionPlan.textContent =
                    error.message || "No se pudo cambiar el estado del plan.";

            } finally {
                botonConfirmarEstadoPlan.disabled = false;
            }
        });
    }


    // Abrir el formulario para editar un plan existente.
    function abrirEdicionPlan(plan) {
        formularioPlan.reset();

        // Activar el modo de edición.
        modoEdicionPlan = true;
        idPlanOriginal = plan.idPlan;

        // El identificador no se puede modificar.
        campoIdPlan.value = plan.idPlan;
        campoIdPlan.disabled = true;

        // Cargar los datos actuales del plan.
        document.getElementById("nombrePlan").value = plan.nombre;
        document.getElementById("duracionPlan").value = plan.duracionDias;
        document.getElementById("precioPlan").value = plan.precio;
        document.getElementById("descripcionPlan").value = plan.descripcion || "";

        tituloModalPlan.textContent = "Editar plan de membresía";
        botonGuardarPlan.textContent = "Guardar cambios";
        estadoFormularioPlan.textContent = "";

        modalPlan.showModal();
    }
    
    // Registrar un nuevo plan o actualizar uno existente.
    if (esAdministrador && formularioPlan) {
        formularioPlan.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const datosPlan = {
                nombre: document.getElementById("nombrePlan").value.trim(),
                duracionDias: Number(document.getElementById("duracionPlan").value),
                precio: Number(document.getElementById("precioPlan").value),
                descripcion: document.getElementById("descripcionPlan").value.trim()
            };

            // Determinar si se registra o se edita.
            const url = modoEdicionPlan
                ? `http://localhost:8080/api/v1/membresias/planes/${encodeURIComponent(idPlanOriginal)}`
                : "http://localhost:8080/api/v1/membresias/planes";

            const metodo = modoEdicionPlan ? "PUT" : "POST";

            // En el registro también se envía el identificador.
            const cuerpoSolicitud = modoEdicionPlan
                ? datosPlan
                : {
                    idPlan: campoIdPlan.value.trim().toUpperCase(),
                    ...datosPlan
                };

            estadoFormularioPlan.textContent = modoEdicionPlan
                ? "Actualizando plan..."
                : "Guardando plan...";

            botonGuardarPlan.disabled = true;

            try {
                const respuesta = await fetch(url, {
                    method: metodo,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(cuerpoSolicitud)
                });

                if (respuesta.status === 401 || respuesta.status === 403) {
                    limpiarSesion();
                    window.location.replace("index.html");
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error(
                        `El servidor respondió con el código ${respuesta.status}.`
                    );
                }
                // Registrar la actividad realizada por el administrador.
                registrarActividad(
                    modoEdicionPlan ? "Edición de plan" : "Creación de plan",
                    `Plan: ${cuerpoSolicitud.idPlan || idPlanOriginal || campoIdPlan.value}`
                );
                // Mostrar una notificación según la operación realizada.
                const notificacion = document.createElement("div");
                notificacion.className = "notificacion-membresia";
                notificacion.textContent = modoEdicionPlan
                    ? "¡El plan se actualizó correctamente!"
                    : "¡El plan se registró correctamente!";

                document.body.appendChild(notificacion);

                requestAnimationFrame(() => {
                    notificacion.classList.add("visible");
                });

                modalPlan.close();

                setTimeout(() => {
                    window.location.reload();
                }, 1500);

            } catch (error) {
                console.error("Error al guardar el plan:", error);

                estadoFormularioPlan.textContent =
                    error.message || "No se pudo guardar el plan.";

            } finally {
                botonGuardarPlan.disabled = false;
            }
        });
    }



    if (encabezado) {
        const accionesEncabezado = encabezado.querySelector(".acciones-encabezado");

        if (accionesEncabezado) {
            const informacion = document.createElement("div");
            informacion.id = "informacionSesion";
            informacion.className = "informacion-sesion";
            informacion.textContent = `Sesión: ${usuario} | Rol: ${rol}`;

            accionesEncabezado.prepend(informacion);
        }
    }

  // Configurar el cierre de sesión.
  if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", () => {
      limpiarSesion();
      window.location.replace("index.html");
    });
  }

  estado.textContent = "Cargando planes...";
  lista.replaceChildren();

  try {
    const urlPlanes = esAdministrador
        ? "http://localhost:8080/api/v1/membresias/planes/admin"
        : "http://localhost:8080/api/v1/membresias/planes";

    const respuesta = await fetch(
        urlPlanes,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (respuesta.status === 401 || respuesta.status === 403) {
      limpiarSesion();
      window.location.replace("index.html");
      return;
    }

    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con el código ${respuesta.status}.`);
    }

    const planes = await respuesta.json();

    if (!Array.isArray(planes) || planes.length === 0) {
      estado.textContent = "No hay planes disponibles.";
      return;
    }

    planes.forEach((plan) => {
      // Los usuarios normales solo visualizan planes activos.
        // El administrador puede visualizar todos.
        if (!esAdministrador && plan.activo === false) {
            return;
        }

      const tarjeta = document.createElement("article");
      tarjeta.className = "tarjeta tarjeta-plan";

      const nombre = document.createElement("h3");
      nombre.textContent = plan.nombre;

      const precio = document.createElement("p");
      precio.className = "precio-plan";
      precio.textContent = `S/ ${Number(plan.precio).toFixed(2)}`;

        const duracion = document.createElement("p");
        duracion.className = "duracion-plan";
        duracion.textContent = `${plan.duracionDias} días de acceso`;

        const descripcion = document.createElement("p");
        descripcion.className = "descripcion-plan";
        descripcion.textContent = plan.descripcion || "Sin descripción disponible.";

        // Mostrar el estado del plan.
        const estadoPlan = document.createElement("p");
        estadoPlan.className = plan.activo
            ? "estado-plan activo"
            : "estado-plan inactivo";

        estadoPlan.textContent = plan.activo
            ? "Plan activo"
            : "Plan desactivado";

        
        // Agregar los datos del plan a la tarjeta.
        tarjeta.append(nombre, precio, duracion, descripcion, estadoPlan);

        // Mostrar los botones de administración solo al administrador.
        if (esAdministrador) {
            const acciones = document.createElement("div");
            acciones.className = "acciones-plan";
            // Botón para editar el plan.
            const botonEditar = document.createElement("button");

            botonEditar.type = "button";
            botonEditar.className = "boton boton-editar-plan";
            botonEditar.innerHTML = `
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 20h9"/>
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                </svg>
            `;

            botonEditar.title = "Editar plan";
            botonEditar.setAttribute("aria-label", "Editar plan");

            botonEditar.addEventListener("click", () => {
                abrirEdicionPlan(plan);
            });

            acciones.appendChild(botonEditar);

            // Botón para activar o desactivar el plan.
            const botonEstado = document.createElement("button");

            botonEstado.type = "button";
            botonEstado.className = "boton boton-estado-plan";
            botonEstado.innerHTML = plan.activo
                ? `
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2v10"/>
                        <path d="M5.5 5.5a9 9 0 1 0 13 0"/>
                    </svg>
                `
                : `
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m5 12 5 5L20 7"/>
                    </svg>
                `;

            botonEstado.title = plan.activo ? "Desactivar plan" : "Activar plan";
            botonEstado.setAttribute(
                "aria-label",
                plan.activo ? "Desactivar plan" : "Activar plan"
            );

            
            botonEstado.addEventListener("click", () => {
                // Guardar el plan que se desea modificar.
                planPendienteEstado = plan;

                const nuevoEstado = !plan.activo;

                // Preparar el mensaje de confirmación.
                tituloConfirmacionPlan.textContent = nuevoEstado
                    ? "Activar plan de membresía"
                    : "Desactivar plan de membresía";

                mensajeConfirmacionPlan.textContent = nuevoEstado
                    ? `¿Estás seguro de que deseas activar el ${plan.nombre}?`
                    : `¿Estás seguro de que deseas desactivar el ${plan.nombre}?`;

                // Restaurar el botón de confirmación.
                botonConfirmarEstadoPlan.disabled = false;
                botonConfirmarEstadoPlan.textContent = nuevoEstado
                    ? "Sí, activar"
                    : "Sí, desactivar";

                // Abrir el modal personalizado.
                modalConfirmacionPlan.showModal();
            });


                acciones.appendChild(botonEstado);

                tarjeta.appendChild(acciones);
            }

        lista.appendChild(tarjeta);

    });

    estado.textContent = lista.children.length > 0
      ? "Estos son los planes disponibles."
      : "No hay planes activos disponibles.";

  } catch (error) {
    console.error("Error al cargar las membresías:", error);
    estado.textContent =
      "No se pudieron cargar los planes. Comprueba que los servicios estén ejecutándose e inténtalo nuevamente.";
  }
}

async function configurarClientes() {
  const token = obtenerToken();

  // Comprobar que exista una sesión.
  if (!token) {
    window.location.replace("index.html");
    return;
  }

  const formulario = document.getElementById("formCliente");
  const botonRegistrar = document.getElementById("btnRegistrarCliente");
  const estadoRegistro = document.getElementById("estadoRegistroCliente");
  const estadoLista = document.getElementById("estadoListaClientes");
  const lista = document.getElementById("listaClientes");
  const campoBusqueda = document.getElementById("buscarCliente");
  const botonBuscar = document.getElementById("btnBuscarCliente");
  const botonMostrarTodos = document.getElementById("btnMostrarTodos");

    // Controles de paginación de clientes.
    const botonPaginaAnterior = document.getElementById("btnPaginaAnteriorClientes");
    const botonPaginaSiguiente = document.getElementById("btnPaginaSiguienteClientes");
    const indicadorPagina = document.getElementById("indicadorPaginaClientes");
    // Elementos de la ventana de edición.
    const modalEditar = document.getElementById("modalEditarCliente");
    const formularioEditar = document.getElementById("formEditarCliente");
    const estadoEdicion = document.getElementById("estadoEdicionCliente");
    const notificacionCliente = document.getElementById("notificacionCliente");
    let temporizadorNotificacion = null;
    const botonGuardarEdicion = document.getElementById("btnGuardarEdicionCliente");
    const botonCancelarEdicion = document.getElementById("btnCancelarEdicionCliente");
    // Variables para controlar los registros mostrados.
    let clientesCargados = [];
    let paginaClientes = 1;
    const registrosPorPagina = 10;  

    const usuario = sessionStorage.getItem("thanosgymUsuario") || "Usuario";
    const rol = sessionStorage.getItem("thanosgymRol") || "No especificado";
    const esAdministrador = rol.trim().toUpperCase() === "ADMIN";

    // Mostrar el enlace Usuarios únicamente al administrador.
    const enlaceUsuarios = document.getElementById("enlaceUsuarios");

    if (enlaceUsuarios) {
        enlaceUsuarios.hidden = !esAdministrador;
    }

    // Mostrar la información de sesión junto al botón Cerrar sesión.
    const encabezado = document.querySelector(".encabezado");

    if (encabezado) {
        const accionesEncabezado = encabezado.querySelector(".acciones-encabezado");

        if (accionesEncabezado) {
            let informacionSesion = document.getElementById("informacionSesion");

            if (!informacionSesion) {
                informacionSesion = document.createElement("div");
                informacionSesion.id = "informacionSesion";
                informacionSesion.className = "informacion-sesion";
            }

            informacionSesion.textContent = `Sesión: ${usuario} | Rol: ${rol}`;

            accionesEncabezado.prepend(informacionSesion);
        }
    }

  if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", () => {
      limpiarSesion();
      window.location.replace("index.html");
    });
  }

  // Función compartida para enviar peticiones al servicio.
  async function solicitarClientes(url, opciones = {}) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(opciones.body ? { "Content-Type": "application/json" } : {}),
        ...opciones.headers
      }
    });

    const datos = await respuesta.json().catch(() => null);

    if (respuesta.status === 401 || respuesta.status === 403) {
      limpiarSesion();
      window.location.replace("index.html");
      throw new Error("La sesión ha expirado o no tienes autorización.");
    }

    if (!respuesta.ok) {
      throw new Error(
        datos?.mensaje ||
        datos?.message ||
        datos?.detail ||
        `Error del servidor: ${respuesta.status}`
      );
    }

    return datos;
  }


  // Consultar y mostrar clientes en la tabla.
  async function cargarClientes(nombre = "") {
    lista.replaceChildren();
    estadoLista.textContent = "Consultando clientes...";

    try {
      const url = new URL("http://localhost:8080/api/v1/clientes");

      if (nombre.trim()) {
        url.searchParams.set("nombre", nombre.trim());
      }

      const clientes = await solicitarClientes(url.toString());

      if (!Array.isArray(clientes) || clientes.length === 0) {
        clientesCargados = [];
        paginaClientes = 1;
        actualizarPaginacionClientes();

        estadoLista.textContent = nombre.trim()
          ? "No se encontraron clientes con ese nombre o apellido."
          : "Todavía no hay clientes registrados.";
        return;
      }

      clientesCargados = clientes;
      paginaClientes = 1;

      mostrarClientes();
      estadoLista.textContent =
        `Se encontraron ${clientes.length} cliente(s).`;

    } catch (error) {
      console.error("Error al consultar clientes:", error);
      clientesCargados = [];
      paginaClientes = 1;
      actualizarPaginacionClientes();

      estadoLista.textContent =
        "No se pudieron consultar los clientes. Revisa la conexión con el API Gateway.";
    }
  }

  // Mostrar los clientes correspondientes a la página actual.
  function mostrarClientes() {
    lista.replaceChildren();

    const totalPaginas = Math.max(
      1,
      Math.ceil(clientesCargados.length / registrosPorPagina)
    );

    paginaClientes = Math.min(paginaClientes, totalPaginas);

    const inicio = (paginaClientes - 1) * registrosPorPagina;
    const clientesPagina = clientesCargados.slice(
      inicio,
      inicio + registrosPorPagina
    );

    clientesPagina.forEach((cliente) => {
      const fila = document.createElement("tr");

      const valores = [
        cliente.idCliente,
        cliente.dni,
        `${cliente.nombres || ""} ${cliente.apellidos || ""}`.trim(),
        cliente.telefono,
        cliente.email || "No registrado",
        cliente.plan || "Sin plan asignado",
        cliente.fechaNacimiento || "No registrada"
      ];

      valores.forEach((valor) => {
        const celda = document.createElement("td");
        celda.textContent = valor ?? "—";
        fila.appendChild(celda);
      });

      // Columna de acciones.
      const celdaAcciones = document.createElement("td");
      const botonEditar = document.createElement("button");

      botonEditar.type = "button";
      botonEditar.className = "boton-editar-cliente";
      botonEditar.textContent = "Editar";
      botonEditar.title = "Editar cliente";
      botonEditar.addEventListener("click", () => {
        abrirEdicionCliente(cliente);
      });

      celdaAcciones.appendChild(botonEditar);
      fila.appendChild(celdaAcciones);

      lista.appendChild(fila);
    });

    actualizarPaginacionClientes();
  }
  // Actualizar los botones y el indicador de paginación.
  function actualizarPaginacionClientes() {
    const totalPaginas = Math.max(
      1,
      Math.ceil(clientesCargados.length / registrosPorPagina)
    );

    indicadorPagina.textContent =
      `Página ${paginaClientes} de ${totalPaginas}`;

    botonPaginaAnterior.disabled = paginaClientes <= 1;
    botonPaginaSiguiente.disabled = paginaClientes >= totalPaginas;
  }

    // Mostrar una notificación temporal.
    function mostrarNotificacionCliente(mensaje) {
        notificacionCliente.textContent = mensaje;
        notificacionCliente.classList.add("visible");

        // Reiniciar el temporizador si ya existe otro aviso.
        clearTimeout(temporizadorNotificacion);

        temporizadorNotificacion = setTimeout(() => {
            notificacionCliente.classList.remove("visible");
        }, 3000);
    }

    // Abrir la ventana y cargar los datos del cliente seleccionado.
    function abrirEdicionCliente(cliente) {
        document.getElementById("idClienteEditar").value = cliente.idCliente;
        document.getElementById("dniEditarCliente").value = cliente.dni || "";
        document.getElementById("nombresEditarCliente").value = cliente.nombres || "";
        document.getElementById("apellidosEditarCliente").value = cliente.apellidos || "";
        document.getElementById("telefonoEditarCliente").value = cliente.telefono || "";
        document.getElementById("emailEditarCliente").value = cliente.email || "";
        document.getElementById("fechaNacimientoEditarCliente").value =
        cliente.fechaNacimiento || "";
        document.getElementById("planEditarCliente").value = cliente.plan || "";

        estadoEdicion.textContent = "";

        modalEditar.showModal();
    }


    // Guardar los cambios del cliente.
    formularioEditar.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!formularioEditar.reportValidity()) return;

        const idCliente = document.getElementById("idClienteEditar").value;

        const clienteActualizado = {
        dni: document.getElementById("dniEditarCliente").value.trim(),
        nombres: document.getElementById("nombresEditarCliente").value.trim(),
        apellidos: document.getElementById("apellidosEditarCliente").value.trim(),
        telefono: document.getElementById("telefonoEditarCliente").value.trim(),
        email: document.getElementById("emailEditarCliente").value.trim() || null,
        fechaNacimiento:
            document.getElementById("fechaNacimientoEditarCliente").value || null,
        plan: document.getElementById("planEditarCliente").value.trim() || null
        };

        estadoEdicion.textContent = "Guardando cambios...";
        botonGuardarEdicion.disabled = true;

        try {
        await solicitarClientes(
            `http://localhost:8080/api/v1/clientes/${idCliente}`,
            {
            method: "PUT",
            body: JSON.stringify(clienteActualizado)
            }
        );

        await cargarClientes(campoBusqueda.value);
        modalEditar.close();

        mostrarNotificacionCliente("¡Cliente actualizado correctamente!");

        } catch (error) {
        console.error("Error al actualizar cliente:", error);
        estadoEdicion.textContent =
            `No se pudieron guardar los cambios: ${error.message}`;
        } finally {
        botonGuardarEdicion.disabled = false;
        }
    });
    // Cerrar la ventana de edición sin guardar cambios.
    botonCancelarEdicion.addEventListener("click", () => {
        formularioEditar.reset();
        estadoEdicion.textContent = "";
        modalEditar.close();
    });
  // Registrar un nuevo cliente.
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!formulario.reportValidity()) return;

    const cliente = {
      dni: document.getElementById("dniCliente").value.trim(),
      nombres: document.getElementById("nombresCliente").value.trim(),
      apellidos: document.getElementById("apellidosCliente").value.trim(),
      telefono: document.getElementById("telefonoCliente").value.trim(),
      email: document.getElementById("emailCliente").value.trim() || null,
      fechaNacimiento:
        document.getElementById("fechaNacimientoCliente").value || null,
      plan: document.getElementById("planCliente").value.trim() || null
    };

    estadoRegistro.textContent = "Registrando cliente...";
    botonRegistrar.disabled = true;

    try {
      const resultado = await solicitarClientes(
        "http://localhost:8080/api/v1/clientes",
        {
          method: "POST",
          body: JSON.stringify(cliente)
        }
      );

      estadoRegistro.textContent =
        `¡Cliente registrado correctamente! ID: ${resultado.idCliente}`;

      formulario.reset();

      // Actualizar la lista para mostrar el registro nuevo.
      await cargarClientes();

    } catch (error) {
      console.error("Error al registrar cliente:", error);
      estadoRegistro.textContent =
        `No se pudo registrar el cliente: ${error.message}`;
    } finally {
      botonRegistrar.disabled = false;
    }
  });

  botonBuscar.addEventListener("click", () => {
    cargarClientes(campoBusqueda.value);
  });

  campoBusqueda.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      cargarClientes(campoBusqueda.value);
    }
  });

  botonMostrarTodos.addEventListener("click", () => {
    campoBusqueda.value = "";
    cargarClientes();
  });
  // Navegar a la página anterior.
    botonPaginaAnterior.addEventListener("click", () => {
        if (paginaClientes > 1) {
            paginaClientes--;
            mostrarClientes();
        }
    });

    // Navegar a la página siguiente.
    botonPaginaSiguiente.addEventListener("click", () => {
        const totalPaginas = Math.ceil(
            clientesCargados.length / registrosPorPagina
        );

        if (paginaClientes < totalPaginas) {
            paginaClientes++;
            mostrarClientes();
        }
    });

  // Mostrar la lista al entrar a la página.
  await cargarClientes();
}

function mostrarToastVenta(tipo, mensaje) {
    // Eliminar un aviso anterior si todavía está visible.
    const avisoAnterior = document.getElementById("toastVenta");

    if (avisoAnterior) {
        avisoAnterior.remove();
    }

    const toast = document.createElement("div");
    toast.id = "toastVenta";
    toast.className = "toast-venta";

    const configuracion = {
        exito: {
            icono: "✓",
            titulo: "¡Operación exitosa!",
            clase: ""
        },
        error: {
            icono: "✕",
            titulo: "No se pudo registrar la venta",
            clase: "toast-venta-error"
        },
        aviso: {
            icono: "!",
            titulo: "Revisa el resultado",
            clase: "toast-venta-aviso"
        }
    };

    const estilo = configuracion[tipo] || configuracion.aviso;

    toast.classList.add(...estilo.clase.split(" ").filter(Boolean));
    toast.setAttribute("role", tipo === "error" ? "alert" : "status");
    toast.setAttribute("aria-live", tipo === "error" ? "assertive" : "polite");

    const icono = document.createElement("span");
    icono.className = "toast-venta-icono";
    icono.textContent = estilo.icono;

    const contenido = document.createElement("div");
    contenido.className = "toast-venta-contenido";

    const titulo = document.createElement("div");
    titulo.className = "toast-venta-titulo";
    titulo.textContent = estilo.titulo;

    const texto = document.createElement("div");
    texto.className = "toast-venta-mensaje";
    texto.textContent = mensaje;

    contenido.append(titulo, texto);
    toast.append(icono, contenido);
    document.body.appendChild(toast);

    // Cerrar automáticamente después de 5 segundos.
    window.setTimeout(() => {
        toast.remove();
    }, 5000);
}

function diagnosticarErrorVenta(error) {
    const codigo = error?.status;
    const mensajeOriginal = error?.message || "";

    // El Gateway o algún servicio respondió con un error de disponibilidad.
    if ([502, 503, 504].includes(codigo)) {
        return {
            tipo: "aviso",
            mensaje:
                `El API Gateway o uno de los servicios no respondió ` +
                `correctamente (HTTP ${codigo}). ` +
                "La operación podría haber quedado parcialmente procesada. " +
                "Consulta el historial del cliente antes de volver a intentarlo."
        };
    }

    // El navegador no pudo recibir una respuesta.
    if (
        error instanceof TypeError ||
        /failed to fetch|networkerror|load failed/i.test(mensajeOriginal)
    ) {
        return {
            tipo: "aviso",
            mensaje:
                "No se pudo recibir una respuesta del servidor. " +
                "No podemos confirmar si la venta se registró. " +
                "Revisa el historial del cliente antes de intentar nuevamente."
        };
    }

    // Otros errores: mostramos el detalle disponible.
    return {
        tipo: "error",
        mensaje: mensajeOriginal ||
            "Ocurrió un error inesperado al procesar la venta."
    };
}

function formatearFecha(fecha) {
    if (!fecha || fecha === "—") {
        return "—";
    }

    // La API devuelve fechas en formato AAAA-MM-DD.
    // Separamos sus partes para evitar cambios de día por zona horaria.
    const partes = String(fecha).match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (partes) {
        const [, anio, mes, dia] = partes;
        return `${dia}/${mes}/${anio}`;
    }

    // Si llega una fecha con hora, intentamos interpretarla.
    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
        return String(fecha);
    }

    return new Intl.DateTimeFormat("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC"
    }).format(fechaConvertida);
}

async function configurarVentas() {
    const token = obtenerToken();

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    const selectorPlan = document.getElementById("planVenta");
    const importeVenta = document.getElementById("importeVenta");
    const estadoVenta = document.getElementById("estadoVenta");
    const botonCerrarSesion = document.getElementById("btnCerrarSesion");

    const usuario = sessionStorage.getItem("thanosgymUsuario") || "Usuario";
    const rol = sessionStorage.getItem("thanosgymRol") || "No especificado";
    const esAdministrador = rol.trim().toUpperCase() === "ADMIN";

    // Mostrar el enlace Usuarios únicamente al administrador.
    const enlaceUsuarios = document.getElementById("enlaceUsuarios");

    if (enlaceUsuarios) {
        enlaceUsuarios.hidden = !esAdministrador;
    }

    // Mostrar la información de sesión junto al botón Cerrar sesión.
    const encabezado = document.querySelector(".encabezado");

    if (encabezado) {
        const accionesEncabezado = encabezado.querySelector(".acciones-encabezado");

        if (accionesEncabezado) {
            const informacionSesion = document.createElement("div");
            informacionSesion.id = "informacionSesion";
            informacionSesion.className = "informacion-sesion";
            informacionSesion.textContent = `Sesión: ${usuario} | Rol: ${rol}`;

            accionesEncabezado.prepend(informacionSesion);
        }
    }

    const dniVenta = document.getElementById("dniVenta");
    const nombresVenta = document.getElementById("nombresVenta");
    const apellidosVenta = document.getElementById("apellidosVenta");
    const telefonoVenta = document.getElementById("telefonoVenta");
    const emailVenta = document.getElementById("emailVenta");
    const fechaNacimientoVenta = document.getElementById("fechaNacimientoVenta");
    
    const estadoCliente = document.getElementById("estadoCliente");

    function mostrarEstadoCliente(tipo, mensaje) {
        estadoCliente.className = `estado-cliente estado-${tipo}`;
        estadoCliente.textContent = mensaje;
    }

    if (botonCerrarSesion) {
        botonCerrarSesion.addEventListener("click", () => {
            limpiarSesion();
            window.location.href = "index.html";
        });
    }

    try {
        estadoVenta.textContent = "Cargando planes disponibles...";

        const respuesta = await fetch(
            "http://localhost:8080/api/v1/membresias/planes",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (respuesta.status === 401 || respuesta.status === 403) {
            limpiarSesion();
            window.location.href = "index.html";
            return;
        }

        if (!respuesta.ok) {
            throw new Error(
                `No se pudieron cargar los planes. Estado HTTP: ${respuesta.status}`
            );
        }

        const planes = await respuesta.json();

        selectorPlan.innerHTML =
            '<option value="">Selecciona un plan</option>';

        planes
            .filter(plan => plan.activo)
            .forEach(plan => {
                const opcion = document.createElement("option");

                opcion.value = plan.idPlan;
                opcion.textContent =
                    `${plan.nombre} - S/ ${Number(plan.precio).toFixed(2)}`;

                opcion.dataset.precio = plan.precio;

                selectorPlan.appendChild(opcion);
            });

        estadoVenta.textContent =
            "Planes cargados correctamente.";

        selectorPlan.addEventListener("change", () => {
            const opcionSeleccionada =
                selectorPlan.options[selectorPlan.selectedIndex];

            if (!selectorPlan.value) {
                importeVenta.textContent = "Selecciona un plan";
                return;
            }

            const precio = Number(opcionSeleccionada.dataset.precio);

            importeVenta.textContent =
                `S/ ${precio.toFixed(2)}`;
        });

        
        // ===== Búsqueda automática de cliente por DNI =====

        let dniConsultado = "";
        let idClienteHistorial = null;
        
        const botonLimpiarCliente =
            document.getElementById("btnLimpiarCliente");

        botonLimpiarCliente.addEventListener("click", () => {
            // Limpiar los datos personales.
            dniVenta.value = "";
            nombresVenta.value = "";
            apellidosVenta.value = "";
            telefonoVenta.value = "";
            emailVenta.value = "";
            fechaNacimientoVenta.value = "";

            // Permitir buscar nuevamente cualquier DNI.
            dniConsultado = "";
            idClienteHistorial = null;

            // Informar al usuario.
            estadoVenta.textContent =
                "Campos del cliente limpiados. Puedes buscar otro DNI o ingresar un cliente nuevo.";
            
            mostrarEstadoCliente(
                "pendiente",
                "Ingresa el DNI para consultar al cliente."
            );
            // Colocar el cursor en el DNI.
            dniVenta.focus();
        });

        
        const botonHistorialVentas = document.getElementById("btnHistorialVentas");
        const estadoHistorialVentas = document.getElementById("estadoHistorialVentas");
        const contenedorHistorialVentas = document.getElementById("contenedorHistorialVentas");

        botonHistorialVentas.addEventListener("click", async () => {
            if (!idClienteHistorial) {
                estadoHistorialVentas.textContent =
                    "Primero busca un cliente registrado por su DNI.";

                contenedorHistorialVentas.innerHTML = "";
                return;
            }

            const token = obtenerToken();

            estadoHistorialVentas.textContent = "Consultando historial...";
            contenedorHistorialVentas.innerHTML = "";

            try {
                const respuesta = await fetch(
                    `http://localhost:8080/api/v1/ventas/cliente/${idClienteHistorial}`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                if (respuesta.status === 401 || respuesta.status === 403) {
                    limpiarSesion();

                    window.location.href = "index.html";
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error(
                        `No se pudo consultar el historial. Código: ${respuesta.status}`
                    );
                }

                const ventas = await respuesta.json();

                if (!Array.isArray(ventas) || ventas.length === 0) {
                    estadoHistorialVentas.textContent =
                        "Este cliente todavía no tiene ventas registradas.";
                    return;
                }

                estadoHistorialVentas.textContent =
                    `Se encontraron ${ventas.length} venta(s).`;

                const tabla = document.createElement("table");

                tabla.innerHTML = `
                    <thead>
                        <tr>
                            <th>ID venta</th>
                            <th>Plan</th>
                            <th>Fecha de inicio</th>
                            <th>Fecha de fin</th>
                            <th>Estado</th>
                            <th>Monto cobrado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                `;

                const cuerpoTabla = tabla.querySelector("tbody");

                ventas.forEach((venta) => {
                    const fila = document.createElement("tr");

                    
                    const valores = [
                        venta.idVenta,
                        venta.plan?.nombre ?? "Sin plan",
                        formatearFecha(venta.fechaInicio),
                        formatearFecha(venta.fechaFin),
                        venta.estado ?? "—",
                        venta.montoCobrado != null ? `S/ ${venta.montoCobrado}` : "—"
                    ];


                    
                    valores.forEach((valor, indice) => {
                        const celda = document.createElement("td");

                        // Columna Estado: mostrar una etiqueta de color.
                        if (indice === 4) {
                            const etiqueta = document.createElement("span");
                            const estadoNormalizado = String(valor).trim().toUpperCase();

                            const clasesEstado = {
                                ACTIVA: "estado-activa",
                                VENCIDA: "estado-vencida",
                                PENDIENTE: "estado-pendiente",
                                CANCELADA: "estado-cancelada"
                            };

                            etiqueta.className = "etiqueta-estado";
                            etiqueta.classList.add(
                                clasesEstado[estadoNormalizado] || "estado-otro"
                            );
                            etiqueta.textContent = String(valor);

                            celda.appendChild(etiqueta);

                        // Columna Monto cobrado: destacar el importe.
                        } else if (indice === 5 && venta.montoCobrado != null) {
                            const monto = document.createElement("span");
                            monto.className = "monto-venta";
                            monto.textContent = `S/ ${venta.montoCobrado}`;
                            celda.appendChild(monto);

                        // Las demás columnas conservan su contenido.
                        } else {
                            celda.textContent = String(valor);
                        }

                        fila.appendChild(celda);
                    });
                    const celdaAcciones = document.createElement("td");

                    if (venta.estado === "ACTIVA") {
                        const botonAnular = document.createElement("button");

                        botonAnular.type = "button";
                        botonAnular.textContent = "×";
                        botonAnular.title = "Anular venta";
                        botonAnular.setAttribute("aria-label", "Anular venta");
                        botonAnular.className = "btn-anular-venta";

                        celdaAcciones.appendChild(botonAnular);
                        botonAnular.addEventListener("click", async () => {
                            const confirmar = await confirmarAnulacionVenta();

                            if (!confirmar) {
                                return;
                            }

                            const token = obtenerToken();

                            botonAnular.disabled = true;
                            botonAnular.textContent = "Procesando...";

                            try {
                                // Buscar el pago asociado a esta venta.
                                const respuestaPago = await fetch(
                                    `http://localhost:8080/api/v1/pagos/venta/${venta.idVenta}`,
                                    {
                                        method: "GET",
                                        headers: {
                                            "Authorization": `Bearer ${token}`
                                        }
                                    }
                                );

                                if (respuestaPago.status === 401 || respuestaPago.status === 403) {
                                    limpiarSesion();
                                    window.location.href = "index.html";
                                    return;
                                }

                                if (!respuestaPago.ok) {
                                    throw new Error("No se pudo consultar el pago asociado a la venta.");
                                }

                                const pago = await respuestaPago.json();

                                if (pago.estado !== "CONFIRMADO") {
                                    throw new Error("El pago no está confirmado y no se puede reembolsar.");
                                }

                                // Solicitar el reembolso del pago.
                                const respuestaReembolso = await fetch(
                                    `http://localhost:8080/api/v1/pagos/${pago.idPago}/reembolsar`,
                                    {
                                        method: "POST",
                                        headers: {
                                            "Authorization": `Bearer ${token}`
                                        }
                                    }
                                );

                                if (respuestaReembolso.status === 401 || respuestaReembolso.status === 403) {
                                    limpiarSesion();
                                    window.location.href = "index.html";
                                    return;
                                }

                                if (!respuestaReembolso.ok) {
                                    throw new Error("No se pudo completar el reembolso y la anulación.");
                                }
                                // Registrar la anulación de la venta.
                                registrarActividad(
                                    "Anulación de venta",
                                    `Venta: ${venta.idVenta} | Cliente: ${nombresVenta.value} ${apellidosVenta.value}`.trim()
                                );
                                mostrarToastVenta(
                                    "exito",
                                    "La venta fue anulada, el pago reembolsado y la membresía suspendida."
                                );

                                // Actualizar el historial para mostrar el nuevo estado.
                                botonHistorialVentas.click();

                            } catch (error) {
                                console.error("Error al anular la venta:", error);

                                mostrarToastVenta("error", error.message);

                                botonAnular.disabled = false;
                                botonAnular.innerHTML = "&times;";
                            }
                        });
                    }

                    fila.appendChild(celdaAcciones);


                    cuerpoTabla.appendChild(fila);
                });

                contenedorHistorialVentas.appendChild(tabla);

            } catch (error) {
                console.error("Error al consultar el historial:", error);

                estadoHistorialVentas.textContent =
                    "Ocurrió un error al consultar el historial. Inténtalo nuevamente.";
            }
        });

        dniVenta.addEventListener("blur", async () => {
            const dni = dniVenta.value.trim();

            // No consultar si el DNI no tiene 8 dígitos.
            
            if (!/^[0-9]{8}$/.test(dni)) {
                mostrarEstadoCliente(
                    "pendiente",
                    dni
                        ? "El DNI debe tener exactamente 8 dígitos."
                        : "Ingresa el DNI para consultar al cliente."
                );
                return;
            }


            // Evitar repetir una consulta para el mismo DNI.
            if (dni === dniConsultado) {
                return;
            }

            dniConsultado = dni;
            estadoVenta.textContent = "Buscando cliente por DNI...";
            mostrarEstadoCliente(
                "buscando",
                "Consultando el servicio de clientes..."
            );
            try {
                const respuestaCliente = await fetch(
                    `http://localhost:8080/api/v1/clientes/dni/${dni}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                // Si la sesión venció, regresar al inicio de sesión.
                if (
                    respuestaCliente.status === 401 ||
                    respuestaCliente.status === 403
                ) {
                    limpiarSesion();
                    window.location.href = "index.html";
                    return;
                }

                // El cliente no está registrado.
                if (respuestaCliente.status === 404) {
                    idClienteHistorial = null;
                    mostrarEstadoCliente(
                        "nuevo",
                        "Cliente nuevo: no encontramos este DNI. Completa sus datos para continuar."
                    );

                    estadoVenta.textContent =
                        "Puedes ingresar los datos del cliente nuevo.";

                    return;
                }

                if (!respuestaCliente.ok) {
                    throw new Error(
                        `Error HTTP ${respuestaCliente.status} al consultar el cliente.`
                    );
                }

                const clienteEncontrado = await respuestaCliente.json();
                
                // No usar una respuesta si el usuario ya cambió el DNI.
                if (dniVenta.value.trim() !== dni) {
                    return;
                }

                idClienteHistorial = clienteEncontrado.idCliente;


                // Completar los campos con los datos recuperados.
                nombresVenta.value = clienteEncontrado.nombres || "";
                apellidosVenta.value = clienteEncontrado.apellidos || "";
                telefonoVenta.value = clienteEncontrado.telefono || "";
                emailVenta.value = clienteEncontrado.email || "";
                fechaNacimientoVenta.value =
                    clienteEncontrado.fechaNacimiento || "";

                
                const nombreCompleto =
                    `${clienteEncontrado.nombres || ""} ${clienteEncontrado.apellidos || ""}`.trim();

                mostrarEstadoCliente(
                    "existente",
                    `✓ Cliente existente: ${nombreCompleto}. Datos recuperados correctamente.`
                );

                estadoVenta.textContent =
                    "Datos del cliente cargados correctamente.";


            } catch (error) {
                console.error("Error al buscar cliente:", error);

                // Permitir reintentar la búsqueda.
                dniConsultado = "";

                mostrarEstadoCliente(
                    "error",
                    "No se pudo consultar el cliente. Verifica la conexión e inténtalo nuevamente."
                );

                estadoVenta.textContent =
                    "No se pudo consultar el cliente. " +
                    "Verifica que el Gateway esté encendido e inténtalo nuevamente.";
            }
        });

        
        // Si cambia el DNI, limpiar los datos del cliente anterior.
        dniVenta.addEventListener("input", () => {
            const dniActual = dniVenta.value.trim();

            if (dniConsultado && dniActual !== dniConsultado) {
                nombresVenta.value = "";
                apellidosVenta.value = "";
                telefonoVenta.value = "";
                emailVenta.value = "";
                fechaNacimientoVenta.value = "";
                
                dniConsultado = "";
                idClienteHistorial = null;
                contenedorHistorialVentas.innerHTML = "";

                estadoHistorialVentas.textContent =
                    "Busca un cliente por DNI para consultar su historial.";
                estadoVenta.textContent =
                    "El DNI ha cambiado. Busca al nuevo cliente o ingresa sus datos.";
            }
            
            if (!dniActual) {
                mostrarEstadoCliente(
                    "pendiente",
                    "Ingresa el DNI para consultar al cliente."
                );
            } else if (!/^[0-9]{8}$/.test(dniActual)) {
                mostrarEstadoCliente(
                    "pendiente",
                    "Ingresa los 8 dígitos del DNI para consultar."
                );
            } else {
                mostrarEstadoCliente(
                    "pendiente",
                    "DNI completo. Sal del campo para consultar al cliente."
                );
            }

        });


        //aquí boton de procesar ventas
        
        const formularioVenta = document.getElementById("formVenta");
        const resultadoVenta = document.getElementById("resultadoVenta");
        const detalleVenta = document.getElementById("detalleVenta");
        const botonProcesar = document.getElementById("btnProcesarVenta");

        formularioVenta.addEventListener("submit", async (evento) => {
            evento.preventDefault();
            // Evitar procesar otra solicitud si ya hay una en curso.
            if (botonProcesar.disabled) {
                return;
            }

            const opcionSeleccionada =
                selectorPlan.options[selectorPlan.selectedIndex];

            if (!selectorPlan.value || !opcionSeleccionada.dataset.precio) {
                estadoVenta.textContent = "Selecciona un plan válido.";
                return;
            }

            const cliente = {
                dni: document.getElementById("dniVenta").value.trim(),
                nombres: document.getElementById("nombresVenta").value.trim(),
                apellidos: document.getElementById("apellidosVenta").value.trim(),
                telefono: document.getElementById("telefonoVenta").value.trim()
            };

            const email = document.getElementById("emailVenta").value.trim();
            const fechaNacimiento =
                document.getElementById("fechaNacimientoVenta").value;

            if (email) {
                cliente.email = email;
            }

            if (fechaNacimiento) {
                cliente.fechaNacimiento = fechaNacimiento;
            }

            const datosVenta = {
                cliente: cliente,
                idPlan: selectorPlan.value,
                fechaInicio: document.getElementById("fechaInicioVenta").value,
                monto: Number(opcionSeleccionada.dataset.precio),
                metodoPago: document.getElementById("metodoPagoVenta").value,
                observaciones:
                    document.getElementById("observacionesVenta").value.trim(),
                enviarNotificacion:
                    document.getElementById("notificacionVenta").checked
            };

            const textoOriginalBoton = botonProcesar.textContent;

            botonProcesar.disabled = true;
            botonProcesar.textContent = "Procesando...";

            estadoVenta.textContent = "Procesando la venta...";
            resultadoVenta.hidden = true;

            try {
                const respuesta = await fetch(
                    "http://localhost:8080/api/v1/orquestacion/venta-membresia",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify(datosVenta)
                    }
                );

                const textoRespuesta = await respuesta.text();
                let resultado;

                try {
                    resultado = textoRespuesta
                        ? JSON.parse(textoRespuesta)
                        : {};
                } catch {
                    resultado = { mensaje: textoRespuesta };
                }

                
                if (!respuesta.ok) {
                    const errorVenta = new Error(
                        resultado.mensaje ||
                        resultado.message ||
                        `Error HTTP ${respuesta.status}`
                    );

                    // Guardamos el código HTTP para identificar el tipo de error.
                    errorVenta.status = respuesta.status;

                    throw errorVenta;
                }


                // Mostrar el resultado real recibido del backend.
                
                // Construir el resultado visual de la operación.
                detalleVenta.replaceChildren();

                const encabezado = document.createElement("div");
                encabezado.className = "resultado-cabecera";

                const tituloResultado = document.createElement("h3");
                tituloResultado.textContent =
                    resultado.estado === "COMPLETADO"
                        ? "¡Venta procesada!"
                        : "Resultado de la operación";

                const estadoGeneral = document.createElement("span");
                estadoGeneral.className = "resultado-estado";
                estadoGeneral.textContent =
                    resultado.estado || "Estado no informado";

                if (resultado.estado === "COMPLETADO") {
                    estadoGeneral.classList.add("estado-completado");
                }

                encabezado.append(tituloResultado, estadoGeneral);
                detalleVenta.appendChild(encabezado);

                const cuadrilla = document.createElement("div");
                cuadrilla.className = "resultado-grid";
                detalleVenta.appendChild(cuadrilla);

                function crearTarjeta(titulo) {
                    const tarjeta = document.createElement("article");
                    tarjeta.className = "resultado-tarjeta";

                    const encabezadoTarjeta = document.createElement("h4");
                    encabezadoTarjeta.textContent = titulo;

                    const contenido = document.createElement("div");
                    contenido.className = "resultado-datos";

                    tarjeta.append(encabezadoTarjeta, contenido);
                    cuadrilla.appendChild(tarjeta);

                    return contenido;
                }

                function agregarFila(contenedor, etiqueta, valor) {
                    if (
                        valor === null ||
                        valor === undefined ||
                        valor === ""
                    ) {
                        return;
                    }

                    const fila = document.createElement("div");
                    fila.className = "resultado-fila";

                    const nombre = document.createElement("span");
                    nombre.className = "resultado-etiqueta";
                    nombre.textContent = etiqueta;

                    const dato = document.createElement("span");
                    dato.className = "resultado-valor";
                    dato.textContent = String(valor);

                    fila.append(nombre, dato);
                    contenedor.appendChild(fila);
                }

                if (resultado.cliente) {
                    const cliente = crearTarjeta("Datos del cliente");

                    agregarFila(
                        cliente,
                        "Nombre",
                        `${resultado.cliente.nombres || ""} ${
                            resultado.cliente.apellidos || ""
                        }`.trim()
                    );
                    agregarFila(
                        cliente,
                        "ID de cliente",
                        resultado.cliente.idCliente
                    );
                    agregarFila(cliente, "DNI", resultado.cliente.dni);
                    agregarFila(
                        cliente,
                        "Teléfono",
                        resultado.cliente.telefono
                    );
                    agregarFila(cliente, "Correo", resultado.cliente.email);
                }

                if (resultado.membresia) {
                    const membresia = crearTarjeta("Membresía");

                    agregarFila(
                        membresia,
                        "Plan",
                        resultado.membresia.plan?.nombre
                    );
                    agregarFila(
                        membresia,
                        "ID de membresía",
                        resultado.membresia.idMembresia
                    );
                    agregarFila(
                        membresia,
                        "Fecha de inicio",
                        resultado.membresia.fechaInicio
                    );
                    agregarFila(
                        membresia,
                        "Fecha de fin",
                        resultado.membresia.fechaFin
                    );
                    agregarFila(
                        membresia,
                        "Estado",
                        resultado.membresia.estado
                    );
                }

                if (resultado.venta) {
                    const venta = crearTarjeta("Detalle de la venta");

                    agregarFila(venta, "ID de venta", resultado.venta.idVenta);
                    agregarFila(venta, "Estado", resultado.venta.estado);
                    agregarFila(
                        venta,
                        "Importe",
                        resultado.venta.montoCobrado == null
                            ? null
                            : `S/ ${Number(
                                  resultado.venta.montoCobrado
                              ).toFixed(2)}`
                    );
                    agregarFila(
                        venta,
                        "Fecha de inicio",
                        resultado.venta.fechaInicio
                    );
                    agregarFila(
                        venta,
                        "Fecha de fin",
                        resultado.venta.fechaFin
                    );
                }

                if (resultado.pago) {
                    const pago = crearTarjeta("Información del pago");

                    agregarFila(pago, "ID de pago", resultado.pago.idPago);
                    agregarFila(pago, "Estado", resultado.pago.estado);
                    agregarFila(
                        pago,
                        "Método de pago",
                        resultado.pago.metodoPago
                    );
                    agregarFila(
                        pago,
                        "Importe",
                        resultado.pago.monto == null
                            ? null
                            : `S/ ${Number(resultado.pago.monto).toFixed(2)}`
                    );
                    agregarFila(
                        pago,
                        "Comprobante",
                        resultado.pago.comprobante
                    );
                }

                if (resultado.notificacion) {
                    const notificacion = crearTarjeta("Notificación");

                    agregarFila(
                        notificacion,
                        "Estado",
                        resultado.notificacion.estado
                    );
                    agregarFila(
                        notificacion,
                        "Canal",
                        resultado.notificacion.canal
                    );
                    agregarFila(
                        notificacion,
                        "Teléfono",
                        resultado.notificacion.telefono
                    );
                    agregarFila(
                        notificacion,
                        "Tipo",
                        resultado.notificacion.tipo
                    );
                }

                if (
                    Array.isArray(resultado.pasosEjecutados) &&
                    resultado.pasosEjecutados.length > 0
                ) {
                    const seccionPasos = document.createElement("section");
                    seccionPasos.className = "resultado-pasos";

                    const tituloPasos = document.createElement("h4");
                    tituloPasos.textContent = "Pasos ejecutados";

                    const listaPasos = document.createElement("ol");

                    resultado.pasosEjecutados.forEach((paso) => {
                        const elemento = document.createElement("li");
                        elemento.textContent = paso;
                        listaPasos.appendChild(elemento);
                    });

                    seccionPasos.append(tituloPasos, listaPasos);
                    detalleVenta.appendChild(seccionPasos);
                }

                resultadoVenta.hidden = false;

                
                if (resultado.estado === "COMPLETADO") {
                    estadoVenta.textContent =
                        "La operación se completó. Revisa el resumen.";

                    estadoVenta.className = "mensaje-venta-exito";
                    // Registrar la venta realizada.
                    registrarActividad(
                        "Registro de venta",
                        `Venta: ${resultado.venta?.idVenta || "No informado"} | Cliente: ${
                            resultado.cliente
                                ? `${resultado.cliente.nombres || ""} ${resultado.cliente.apellidos || ""}`.trim()
                                : "No informado"
                        }`
                    );
                    mostrarToastVenta(
                        "exito",
                        "La membresía y la venta se registraron correctamente."
                    );
                    
                    // Limpiar los campos para registrar la siguiente venta.
                    formularioVenta.reset();

                    // Limpiar también el cliente seleccionado internamente.
                    idClienteHistorial = null;
                    dniConsultado = "";

                    // Limpiar el historial anterior para evitar confusiones.
                    contenedorHistorialVentas.innerHTML = "";
                    estadoHistorialVentas.textContent =
                        "Busca un cliente por DNI para consultar su historial.";

                } else {
                    estadoVenta.textContent =
                        `La venta no está confirmada como completada. ` +
                        `Estado recibido: ${resultado.estado || "no informado"}. ` +
                        "Revisa el resumen antes de continuar.";

                    estadoVenta.className = "mensaje-venta-aviso";

                    mostrarToastVenta(
                        "aviso",
                        "La respuesta del servidor requiere que revises el resultado."
                    );
                }



            } catch (error) {
                console.error("Error al procesar la venta:", error);

                const diagnostico = diagnosticarErrorVenta(error);

                estadoVenta.textContent = diagnostico.mensaje;

                if (diagnostico.tipo === "aviso") {
                    estadoVenta.className = "mensaje-venta-aviso";
                    mostrarToastVenta("aviso", diagnostico.mensaje);
                } else {
                    estadoVenta.className = "mensaje-venta-error";
                    mostrarToastVenta("error", diagnostico.mensaje);
                }
            }finally {
                botonProcesar.disabled = false;
                botonProcesar.textContent = textoOriginalBoton;
            }
        });


    } catch (error) {
        console.error("Error al cargar los planes:", error);

        estadoVenta.textContent =
            "No se pudieron cargar los planes. " +
            "Verifica que el Gateway esté encendido e inténtalo nuevamente.";
    }
}
function configurarPagos() {
    const formulario = document.getElementById("formularioBuscarPagos");

    // Obtener los datos del usuario que inició sesión.
    const usuario = sessionStorage.getItem("thanosgymUsuario") || "Usuario";
    const rol = sessionStorage.getItem("thanosgymRol") || "No especificado";

    const esAdministrador = rol.trim().toUpperCase() === "ADMIN";

    // Mostrar el enlace Usuarios únicamente al administrador.
    const enlaceUsuarios = document.getElementById("enlaceUsuarios");

    if (enlaceUsuarios) {
        enlaceUsuarios.hidden = !esAdministrador;
    }

    // Mostrar la información de sesión junto al botón Cerrar sesión.
    const encabezado = document.querySelector(".encabezado");

    if (encabezado) {
        const accionesEncabezado = encabezado.querySelector(".acciones-encabezado");

        if (accionesEncabezado) {
            const informacionSesion = document.createElement("div");
            informacionSesion.id = "informacionSesion";
            informacionSesion.className = "informacion-sesion";
            informacionSesion.textContent = `Sesión: ${usuario} | Rol: ${rol}`;

            accionesEncabezado.prepend(informacionSesion);
        }
    }

    if (!formulario) {
        console.error("No se encontró el formulario de búsqueda de pagos.");
        return;
    }

    // Configurar el botón Cerrar sesión.
    const botonCerrarSesion = document.getElementById("btnCerrarSesion");

    if (botonCerrarSesion) {
        botonCerrarSesion.addEventListener("click", () => {
            limpiarSesion();
            window.location.replace("index.html");
        });
    }


    formulario.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const dni = document.getElementById("dniClientePagos").value.trim();
        const estado = document.getElementById("estadoPagos");
        const token = obtenerToken();

        if (!token) {
            limpiarSesion();
            window.location.replace("index.html");
            return;
        }

        if (!/^[0-9]{8}$/.test(dni)) {
            estado.textContent = "El DNI debe tener exactamente 8 dígitos.";
            return;
        }

        estado.textContent = "Buscando cliente por DNI...";

        try {
            const respuestaCliente = await fetch(
                `http://localhost:8080/api/v1/clientes/dni/${dni}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (
                respuestaCliente.status === 401 ||
                respuestaCliente.status === 403
            ) {
                limpiarSesion();
                window.location.replace("index.html");
                return;
            }

            if (respuestaCliente.status === 404) {
                estado.textContent = "No encontramos un cliente registrado con ese DNI.";
                return;
            }

            if (!respuestaCliente.ok) {
                throw new Error(`Error al buscar cliente: HTTP ${respuestaCliente.status}`);
            }

            const cliente = await respuestaCliente.json();

            if (!cliente.idCliente) {
                throw new Error("La respuesta del servicio no contiene el idCliente.");
            }

            
            estado.textContent =
                `Cliente encontrado: ${cliente.nombres || ""} ${cliente.apellidos || ""}. Consultando pagos...`;

            const respuestaPagos = await fetch(
                `http://localhost:8080/api/v1/pagos/cliente/${cliente.idCliente}?limit=12`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (
                respuestaPagos.status === 401 ||
                respuestaPagos.status === 403
            ) {
                limpiarSesion();
                window.location.replace("index.html");
                return;
            }

            if (!respuestaPagos.ok) {
                throw new Error(
                    `Error al consultar pagos: HTTP ${respuestaPagos.status}`
                );
            }

            const pagos = await respuestaPagos.json();
            const contenedor = document.getElementById("contenedorPagos");

            contenedor.replaceChildren();

            // Crear o recuperar el resumen del cliente.
            let resumenCliente = document.getElementById("resumenClientePagos");

            if (!resumenCliente) {
                resumenCliente = document.createElement("div");
                resumenCliente.id = "resumenClientePagos";
                resumenCliente.className = "resumen-cliente-pagos";

                // Colocar el resumen antes del título del historial.
                const seccionResultados = contenedor.parentElement;
                const tituloHistorial = seccionResultados.querySelector("h2");

                seccionResultados.insertBefore(resumenCliente, tituloHistorial);
            }

            // Preparar los datos del cliente.
            const nombreCompleto = `${cliente.nombres || ""} ${cliente.apellidos || ""}`.trim();

            const nombreCliente = document.createElement("p");
            nombreCliente.textContent = `Cliente: ${nombreCompleto || "No disponible"}`;

            const dniCliente = document.createElement("p");
            dniCliente.textContent = `DNI: ${dni}`;

            const cantidadPagos = document.createElement("p");
            cantidadPagos.textContent = `Pagos encontrados: ${Array.isArray(pagos) ? pagos.length : 0}`;

            // Mostrar los datos actualizados.
            resumenCliente.replaceChildren(
                nombreCliente,
                dniCliente,
                cantidadPagos
            );


            
            if (!Array.isArray(pagos) || pagos.length === 0) {
                // Crear presentación para el historial vacío.
                const estadoVacio = document.createElement("div");
                estadoVacio.className = "estado-vacio-pagos";

                const icono = document.createElement("div");
                icono.className = "icono-sin-pagos";
                icono.textContent = "↗";

                const tituloVacio = document.createElement("h3");
                tituloVacio.textContent = "Sin pagos registrados";

                const mensajeVacio = document.createElement("p");
                mensajeVacio.textContent =
                    "Este cliente todavía no tiene pagos registrados. Cuando realice su primer pago, aparecerá aquí su historial.";

                estadoVacio.append(
                    icono,
                    tituloVacio,
                    mensajeVacio
                );

                contenedor.replaceChildren(estadoVacio);

                estado.textContent =
                    `Cliente encontrado: ${cliente.nombres || ""} ${cliente.apellidos || ""}. No tiene pagos registrados.`;

                return;
            }


            
            pagos.forEach(function (pago) {
                // Elemento desplegable del historial.
                const registro = document.createElement("details");
                registro.className = "registro-pago";

                // Resumen visible sin desplegar el registro.
                const resumen = document.createElement("summary");
                resumen.className = "resumen-pago";

                const identificacion = document.createElement("span");
                identificacion.className = "identificacion-pago";
                identificacion.textContent = `Pago #${pago.idPago}`;

                const montoResumen = document.createElement("span");
                montoResumen.className = "monto-pago";
                montoResumen.textContent = `S/ ${pago.monto}`;

                
                const estadoResumen = document.createElement("span");
                estadoResumen.className = "estado-pago";
                estadoResumen.textContent = pago.estado;

                if (pago.estado === "CONFIRMADO") {
                    estadoResumen.classList.add("estado-confirmado");
                } else if (pago.estado === "REEMBOLSADO") {
                    estadoResumen.classList.add("estado-reembolsado");
                }


                resumen.append(
                    identificacion,
                    montoResumen,
                    estadoResumen
                );

                // Información que aparece al desplegar el registro.
                const detalles = document.createElement("div");
                detalles.className = "detalles-pago";

                const venta = document.createElement("p");
                venta.textContent = `Venta: ${pago.idVenta}`;

                const monto = document.createElement("p");
                monto.textContent = `Monto: S/ ${pago.monto}`;

                const metodo = document.createElement("p");
                metodo.textContent = `Método de pago: ${pago.metodoPago}`;

                
                const fecha = document.createElement("p");
                const fechaOriginal = pago.timestamp;

                if (fechaOriginal) {
                    const fechaPago = new Date(fechaOriginal);

                    if (!Number.isNaN(fechaPago.getTime())) {
                        const fechaFormateada = new Intl.DateTimeFormat("es-PE", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hourCycle: "h23"
                        }).format(fechaPago).replace(",", " -");

                        fecha.textContent = `Fecha: ${fechaFormateada}`;
                    } else {
                        fecha.textContent = `Fecha: ${fechaOriginal}`;
                    }
                } else {
                    fecha.textContent = "Fecha: No disponible";
                }


                const estadoPago = document.createElement("p");
                estadoPago.textContent = `Estado: ${pago.estado}`;

                // Botón para consultar el comprobante.
                const botonComprobante = document.createElement("button");
                botonComprobante.type = "button";
                botonComprobante.className = "boton";
                botonComprobante.textContent = "Ver comprobante";

                botonComprobante.addEventListener("click", async function () {
                    const contenido = document.getElementById("contenidoComprobante");
                    const modal = document.getElementById("modalComprobante");

                    if (modal && !modal.open) {
                        modal.showModal();
                    }

                    contenido.textContent = "Consultando comprobante...";

                    try {
                        const respuestaComprobante = await fetch(
                            `http://localhost:8080/api/v1/pagos/${pago.idPago}/comprobante`,
                            {
                                method: "GET",
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            }
                        );

                        if (
                            respuestaComprobante.status === 401 ||
                            respuestaComprobante.status === 403
                        ) {
                            limpiarSesion();
                            window.location.replace("index.html");
                            return;
                        }

                        if (!respuestaComprobante.ok) {
                            throw new Error(
                                `Error al consultar comprobante: HTTP ${respuestaComprobante.status}`
                            );
                        }

                        contenido.textContent = await respuestaComprobante.text();
                    } catch (error) {
                        console.error("Error al consultar comprobante:", error);
                        contenido.textContent =
                            "No se pudo consultar el comprobante. Verifica que el API Gateway y el servicio de Pagos estén encendidos.";
                    }
                });

                detalles.append(
                    venta,
                    monto,
                    metodo,
                    fecha,
                    estadoPago,
                    botonComprobante
                );

                
                registro.append(resumen, detalles);

                // Mantener un solo pago desplegado a la vez.
                registro.addEventListener("toggle", function () {
                    if (registro.open) {
                        contenedor.querySelectorAll(".registro-pago[open]").forEach(function (otroRegistro) {
                            if (otroRegistro !== registro) {
                                otroRegistro.open = false;
                            }
                        });
                    }
                });

                contenedor.appendChild(registro);

            });


            estado.textContent =
                `Se encontraron ${pagos.length} pago(s) para ${cliente.nombres || ""} ${cliente.apellidos || ""}.`;


            // En el siguiente paso usaremos cliente.idCliente
            // para consultar los pagos registrados.
        } catch (error) {
            console.error("Error al buscar cliente para pagos:", error);
            estado.textContent =
                "No se pudo consultar al cliente. Verifica que el API Gateway esté encendido.";
        }
    });
    
    const modalComprobante = document.getElementById("modalComprobante");
    const btnCerrarComprobante = document.getElementById("btnCerrarComprobante");
    const btnCerrarComprobanteInferior = document.getElementById("btnCerrarComprobanteInferior");

    if (modalComprobante && btnCerrarComprobante && btnCerrarComprobanteInferior) {
        btnCerrarComprobante.addEventListener("click", function () {
            modalComprobante.close();
        });

        btnCerrarComprobanteInferior.addEventListener("click", function () {
            modalComprobante.close();
        });
    }

}
// Line 2726
