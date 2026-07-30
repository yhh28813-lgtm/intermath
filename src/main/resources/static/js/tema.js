document.addEventListener("DOMContentLoaded", () => {

    const boton = document.getElementById("modoOscuro");

    if (!boton) {
        console.error("No se encontró el botón modoOscuro");
        return;
    }

    if (localStorage.getItem("tema") === "oscuro") {
        document.body.classList.add("dark");
        boton.innerHTML = "☀️";
    }

    boton.addEventListener("click", () => {

        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {

            boton.innerHTML = "☀️";
            localStorage.setItem("tema", "oscuro");

        } else {

            boton.innerHTML = "🌙";
            localStorage.setItem("tema", "claro");

        }

    });

});