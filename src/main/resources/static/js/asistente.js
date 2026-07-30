document.addEventListener("DOMContentLoaded", () => {

    const abrir = document.getElementById("abrirAsistente");
    const cerrar = document.getElementById("cerrarAsistente");
    const panel = document.getElementById("panelAsistente");
    const form = document.getElementById("formAsistente");
    const input = document.getElementById("inputAsistente");
    const mensajesEl = document.getElementById("mensajesAsistente");

    if (!abrir || !panel || !form) return;

    let historial = [];
    let enviando = false;

    abrir.addEventListener("click", () => {
        panel.classList.toggle("oculto");
        if (!panel.classList.contains("oculto")) {
            input.focus();
        }
    });

    cerrar.addEventListener("click", () => {
        panel.classList.add("oculto");
    });

    function agregarMensaje(texto, rol) {
        const div = document.createElement("div");
        div.className = "msg " + (rol === "user" ? "msg-user" : "msg-bot");
        div.textContent = texto;
        mensajesEl.appendChild(div);
        mensajesEl.scrollTop = mensajesEl.scrollHeight;
        return div;
    }

    form.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        const texto = input.value.trim();

        if (!texto || enviando) return;

        agregarMensaje(texto, "user");
        historial.push({ rol: "user", texto: texto });

        input.value = "";
        enviando = true;

        const cargando = agregarMensaje("Escribiendo...", "bot");
        cargando.classList.add("msg-cargando");

        try {

            const respuesta = await fetch("/api/asistente", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mensajes: historial })
            });

            const datos = await respuesta.json();

            cargando.remove();

            if (!respuesta.ok || datos.error) {

                agregarMensaje(
                    datos.error || "Ocurrió un error. Intenta de nuevo.",
                    "bot"
                );

            } else {

                agregarMensaje(datos.respuesta, "bot");
                historial.push({ rol: "model", texto: datos.respuesta });

            }

        } catch (error) {

            cargando.remove();
            agregarMensaje("No se pudo conectar con el asistente.", "bot");

        } finally {

            enviando = false;

        }

    });

});
