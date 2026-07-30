document.addEventListener("DOMContentLoaded", () => {

    const libro = document.getElementById("libro");

    const abrirLibro =
    document.getElementById("abrirLibro");

    const siguiente =
    document.getElementById("siguiente");

    const anterior =
    document.getElementById("anterior");



    let paginaActual = 0;

    const hojas =
    document.querySelectorAll(".hoja");



    abrirLibro.addEventListener("click", () => {

        libro.classList.add("abierto");

        abrirLibro.style.display = "none";

    });



   function mostrarPagina(indice){

    hojas.forEach((hoja)=>{

        hoja.classList.remove("activa");

        hoja.classList.remove("girando");

    });

    hojas[indice].classList.add("activa");

}



   siguiente.addEventListener("click",()=>{

    if(paginaActual >= hojas.length-1) return;

    hojas[paginaActual].classList.add("girando");

    setTimeout(()=>{

        paginaActual++;

        mostrarPagina(paginaActual);

    },700);

});

    anterior.addEventListener("click",()=>{

    if(paginaActual<=0) return;

    paginaActual--;

    mostrarPagina(paginaActual);

});

});