(() => {
    // EVITAR QUE EL ARCHIVO SE INICIE DOS VECES
    if (window.inventarioAppIniciado) return;
    window.inventarioAppIniciado = true;

    // 1. DATOS DE CONEXIÓN CON SUPABASE
    const SUPABASE_URL = "https://izeapvteqisdazffumzv.supabase.co/rest/v1/";
    const SUPABASE_KEY = "sb_publishable_hntwU9AqJO4aI-w8g6Xy3g_KxMG0ySQ";
    // 2. CONECTAR CON SUPABASE
    if (!window.supabase) {
        console.error("No se pudo cargar la librería de Supabase.");
        return;
    }

    const cliente = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    // 3. ELEMENTOS DEL HTML
    const formulario = document.getElementById("formulario");
    const mensaje = document.getElementById("mensaje");
    const listaProductos = document.getElementById("listaProductos");
    const buscador = document.getElementById("buscador");
    const btnGuardar = document.getElementById("btnGuardar");
    const btnCancelar = document.getElementById("btnCancelar");

    let productos = [];

    // 4. MOSTRAR MENSAJES
    function mostrarMensaje(texto, error = false) {
        mensaje.textContent = texto;
        mensaje.style.color = error ? "#dc2626" : "#15803d";
    }

    // 5. CONSULTAR PRODUCTOS
    async function consultarProductos() {
        listaProductos.innerHTML = `
            <tr><td colspan="5">Cargando productos...</td></tr>
        `;

        const { data, error } = await cliente
            .from("productos")
            .select("*")
            .order("id", { ascending: true });

        if (error) {
            mostrarMensaje("Error al consultar: " + error.message, true);
            listaProductos.innerHTML = `
                <tr><td colspan="5">No se pudieron cargar los productos.</td></tr>
            `;
            return;
        }

        productos = data || [];
        mostrarProductos();
        actualizarEstadisticas();
    }

    // 6. MOSTRAR PRODUCTOS EN LA TABLA
    function mostrarProductos() {
        const texto = buscador.value.toLowerCase().trim();

        const filtrados = productos.filter(producto =>
            String(producto.nombre).toLowerCase().includes(texto)
        );

        listaProductos.innerHTML = "";

        if (filtrados.length === 0) {
            listaProductos.innerHTML = `
                <tr>
                    <td colspan="5">No se encontraron productos.</td>
                </tr>
            `;
            return;
        }

        filtrados.forEach(producto => {
            const fila = document.createElement("tr");

            const valores = [
                producto.id,
                producto.nombre,
                "$" + Number(producto.precio).toLocaleString("es-CO"),
                producto.cantidad
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            const acciones = document.createElement("td");

            const botonEditar = document.createElement("button");
            botonEditar.type = "button";
            botonEditar.textContent = "Editar";
            botonEditar.dataset.accion = "editar";
            botonEditar.dataset.id = producto.id;

            const botonEliminar = document.createElement("button");
            botonEliminar.type = "button";
            botonEliminar.textContent = "Eliminar";
            botonEliminar.className = "btn-eliminar";
            botonEliminar.dataset.accion = "eliminar";
            botonEliminar.dataset.id = producto.id;

            acciones.appendChild(botonEditar);
            acciones.appendChild(botonEliminar);
            fila.appendChild(acciones);

            listaProductos.appendChild(fila);
        });
    }

    // 7. ACTUALIZAR ESTADÍSTICAS
    function actualizarEstadisticas() {
        const total = productos.length;

        const unidades = productos.reduce(
            (suma, p) => suma + Number(p.cantidad), 0
        );

        const valor = productos.reduce(
            (suma, p) =>
                suma + Number(p.precio) * Number(p.cantidad), 0
        );

        document.getElementById("totalProductos").textContent = total;
        document.getElementById("totalUnidades").textContent = unidades;

        document.getElementById("valorInventario").textContent =
            "$" + valor.toLocaleString("es-CO");
    }

    // 8. LIMPIAR FORMULARIO
    function limpiarFormulario() {
        formulario.reset();
        document.getElementById("id").value = "";
        btnGuardar.textContent = "Guardar producto";
        btnCancelar.hidden = true;
    }

    // 9. GUARDAR O ACTUALIZAR PRODUCTO
    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("id").value;
        const nombre = document.getElementById("nombre").value.trim();
        const precioTexto = document.getElementById("precio").value;
        const cantidadTexto = document.getElementById("cantidad").value;

        const precio = Number(precioTexto);
        const cantidad = Number(cantidadTexto);

        if (
            !nombre ||
            precioTexto === "" ||
            cantidadTexto === "" ||
            !Number.isFinite(precio) ||
            !Number.isInteger(cantidad) ||
            precio < 0 ||
            cantidad < 0
        ) {
            mostrarMensaje("Revisa los datos ingresados.", true);
            return;
        }

        const producto = { nombre, precio, cantidad };

        btnGuardar.disabled = true;
        btnGuardar.textContent = "Guardando...";

        let resultado;

        try {
            if (id) {
                resultado = await cliente
                    .from("productos")
                    .update(producto)
                    .eq("id", id);
            } else {
                resultado = await cliente
                    .from("productos")
                    .insert([producto]);
            }

            if (resultado.error) {
                mostrarMensaje("Error: " + resultado.error.message, true);
                return;
            }

            mostrarMensaje(
                id
                    ? "Producto actualizado correctamente."
                    : "Producto guardado correctamente."
            );

            limpiarFormulario();
            await consultarProductos();

        } catch (error) {
            mostrarMensaje("Error de conexión: " + error.message, true);

        } finally {
            btnGuardar.disabled = false;
            btnGuardar.textContent = "Guardar producto";
        }
    });

    // 10. EDITAR PRODUCTO
    function editarProducto(id) {
        const producto = productos.find(p => String(p.id) === String(id));

        if (!producto) return;

        document.getElementById("id").value = producto.id;
        document.getElementById("nombre").value = producto.nombre;
        document.getElementById("precio").value = producto.precio;
        document.getElementById("cantidad").value = producto.cantidad;

        btnGuardar.textContent = "Actualizar producto";
        btnCancelar.hidden = false;

        mostrarMensaje("Editando producto: " + producto.nombre);

        formulario.scrollIntoView({ behavior: "smooth" });
    }

    // 11. ELIMINAR PRODUCTO
    async function borrarProducto(id) {
        const producto = productos.find(p => String(p.id) === String(id));

        if (!producto) return;

        if (!confirm("¿Deseas eliminar " + producto.nombre + "?")) {
            return;
        }

        const { error } = await cliente
            .from("productos")
            .delete()
            .eq("id", id);

        if (error) {
            mostrarMensaje("Error al eliminar: " + error.message, true);
            return;
        }

        mostrarMensaje("Producto eliminado correctamente.");
        await consultarProductos();
    }

    // 12. BOTONES DE EDITAR Y ELIMINAR
    listaProductos.addEventListener("click", (e) => {
        const boton = e.target.closest("button[data-accion]");

        if (!boton) return;

        const id = boton.dataset.id;

        if (boton.dataset.accion === "editar") {
            editarProducto(id);
        }

        if (boton.dataset.accion === "eliminar") {
            borrarProducto(id);
        }
    });

    // 13. BUSCADOR
    buscador.addEventListener("input", mostrarProductos);

    // 14. CANCELAR EDICIÓN
    btnCancelar.addEventListener("click", () => {
        limpiarFormulario();
        mostrarMensaje("Edición cancelada.");
    });

    // 15. INICIAR PLATAFORMA
    consultarProductos();

})();