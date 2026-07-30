document.addEventListener("DOMContentLoaded", () => {

    //==============================
    // ELEMENTOS
    //==============================

    const cantidad = document.getElementById("cantidad");
    const tablaPuntos = document.getElementById("tablaPuntos");

    const valorX = document.getElementById("valorX");

    const resultado = document.getElementById("resultado");
    const procedimiento = document.getElementById("procedimiento");

    const btnCalcular = document.getElementById("btnCalcular");
    const btnLimpiar = document.getElementById("btnLimpiar");
    const btnProcedimiento = document.getElementById("btnProcedimiento");
    const btnPDF = document.getElementById("btnPDF");

    let grafica = null;

    let ultimoResultado = "";
    let ultimoProcedimiento = "";

    //==============================
    // CREAR TABLA
    //==============================

    function crearTabla(){

        let numero = parseInt(cantidad.value);

        let html = `

        <table class="tabla">

            <thead>

                <tr>

                    <th>X</th>

                    <th>Y</th>

                </tr>

            </thead>

            <tbody>

        `;

        for(let i=1;i<=numero;i++){

            html += `

            <tr>

                <td>

                    <input
                        type="number"
                        id="x${i}"
                        placeholder="x${i}">

                </td>

                <td>

                    <input
                        type="number"
                        id="y${i}"
                        placeholder="y${i}">

                </td>

            </tr>

            `;

        }

        html += `

            </tbody>

        </table>

        `;

        tablaPuntos.innerHTML = html;

    }

    crearTabla();

    cantidad.addEventListener("change",crearTabla);
        //==============================
    // BOTÓN CALCULAR
    //==============================

    btnCalcular.addEventListener("click", () => {

        let numero = parseInt(cantidad.value);

        let puntos = [];

        // Leer puntos

        for(let i=1;i<=numero;i++){

            let x = parseFloat(document.getElementById("x"+i).value);
            let y = parseFloat(document.getElementById("y"+i).value);

            if(isNaN(x) || isNaN(y)){

                alert("Completa todos los puntos.");

                return;

            }

            puntos.push({
                x:x,
                y:y
            });

        }

        // Leer X

        let xBuscar = parseFloat(valorX.value);

        if(isNaN(xBuscar)){

            alert("Escribe el valor de X.");

            return;

        }

        //==============================
        // INTERPOLACIÓN DE LAGRANGE
        //==============================

        function lagrange(x){

            let y = 0;

            for(let i=0;i<puntos.length;i++){

                let termino = puntos[i].y;

                for(let j=0;j<puntos.length;j++){

                    if(i!==j){

                        termino *=
                        (x-puntos[j].x)/
                        (puntos[i].x-puntos[j].x);

                    }

                }

                y += termino;

            }

            return y;

        }

        let yResultado = lagrange(xBuscar);

        //==============================
        // LISTA DE PUNTOS
        //==============================

        let lista = "";

        puntos.forEach((p,indice)=>{

            lista += `

            <p>

                Punto ${indice+1} :
                (${p.x}, ${p.y})

            </p>

            `;

        });

        //==============================
        // PROCEDIMIENTO
        //==============================

        let textoProcedimiento="";

        puntos.forEach((p,indice)=>{

            textoProcedimiento += `

            <p>

                L${indice+1}(x) generado usando
                el punto (${p.x}, ${p.y})

            </p>

            `;

        });
                //==============================
        // RESULTADO
        //==============================

        resultado.style.display = "block";

        resultado.innerHTML = `

            <h2>Resultado 🧮</h2>

            <h3>Método utilizado</h3>

            <p>Interpolación de Lagrange</p>

            <hr>

            <h3>Puntos utilizados</h3>

            ${lista}

            <hr>

            <h3>Valor buscado</h3>

            <p>X = ${xBuscar}</p>

            <hr>

            <h3>Fórmula utilizada</h3>

            <p>

                <strong>P(x) = Σ yi · Li(x)</strong>

            </p>

            <p>

                Li(x)=Π (x-xj)/(xi-xj)

            </p>

            <hr>

            <h2>

                f(${xBuscar}) =
                ${yResultado.toFixed(4)}

            </h2>

        `;

        //==============================
        // PROCEDIMIENTO
        //==============================

        ultimoProcedimiento = `

            <h2>Procedimiento</h2>

            <p>

                Para resolver la interpolación se
                construyeron los polinomios base
                de Lagrange utilizando los puntos
                proporcionados.

            </p>

            ${textoProcedimiento}

            <hr>

            <p>

                Resultado obtenido:

                <strong>

                f(${xBuscar}) =
                ${yResultado.toFixed(4)}

                </strong>

            </p>

        `;

        procedimiento.innerHTML = ultimoProcedimiento;

        procedimiento.style.display = "none";

        btnProcedimiento.textContent =
        "📖 Mostrar procedimiento";

        ultimoResultado = yResultado.toFixed(4);
                //==============================
        // GRÁFICA
        //==============================

        let puntosGrafica = puntos.map(p => ({
            x: p.x,
            y: p.y
        }));

        let curva = [];

        let minimo = Math.min(...puntos.map(p => p.x));
        let maximo = Math.max(...puntos.map(p => p.x));

        let pasos = 100;

        for(let i = 0; i <= pasos; i++){

            let x = minimo + ((maximo - minimo) / pasos) * i;

            curva.push({
                x: x,
                y: lagrange(x)
            });

        }

        const ctx = document
            .getElementById("graficaInterpolacion");

        if(grafica){

            grafica.destroy();

        }

        grafica = new Chart(ctx,{

            type:"scatter",

            data:{

                datasets:[

                    {

                        label:"Curva de interpolación",

                        data:curva,

                        showLine:true,

                        pointRadius:0,

                        borderWidth:3,

                        borderColor:"#FF6B00",

                        tension:.35

                    },

                    {

                        label:"Puntos conocidos",

                        data:puntosGrafica,

                        backgroundColor:"#2196F3",

                        borderColor:"#ffffff",

                        borderWidth:2,

                        pointRadius:7

                    },

                    {

                        label:"Resultado",

                        data:[

                            {

                                x:xBuscar,

                                y:yResultado

                            }

                        ],

                        backgroundColor:"#E53935",

                        pointRadius:9

                    }

                ]

            },

            options:{

                responsive:true,

                maintainAspectRatio:true,

                aspectRatio: window.innerWidth < 600 ? 1.1 : 2,

                plugins:{

                    legend:{

                        position:"top"

                    }

                },

                scales:{

                    x:{

                        title:{

                            display:true,

                            text:"Eje X"

                        }

                    },

                    y:{

                        title:{

                            display:true,

                            text:"Eje Y"

                        }

                    }

                }

            }

        });

    });

    //==============================
    // MOSTRAR / OCULTAR PROCEDIMIENTO
    //==============================

    btnProcedimiento.addEventListener("click",()=>{

        if(procedimiento.style.display==="none"){

            procedimiento.style.display="block";

            btnProcedimiento.textContent="📕 Ocultar procedimiento";

        }else{

            procedimiento.style.display="none";

            btnProcedimiento.textContent="📖 Mostrar procedimiento";

        }

    });

    //==============================
    // LIMPIAR
    //==============================

    btnLimpiar.addEventListener("click",()=>{

        crearTabla();

        valorX.value="";

        resultado.style.display="none";

        resultado.innerHTML="";

        procedimiento.style.display="none";

        procedimiento.innerHTML="";

        btnProcedimiento.textContent="📖 Procedimiento";

        if(grafica){

            grafica.destroy();

            grafica=null;

        }

    });
        //==============================
    // DESCARGAR PDF
    //==============================

    btnPDF.addEventListener("click",()=>{

        if(resultado.innerHTML===""){

            alert("Primero realiza un cálculo.");

            return;

        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF();

        //==============================
        // ENCABEZADO
        //==============================

        pdf.setFillColor(255,107,0);
        pdf.rect(0,0,210,20,"F");

        pdf.setTextColor(255,255,255);
        pdf.setFontSize(20);
        pdf.text("INTERMATH",15,13);

        pdf.setFontSize(11);
        pdf.text(
            "Reporte de Interpolación de Lagrange",
            120,
            13
        );

        //==============================
        // FECHA
        //==============================

        pdf.setTextColor(0,0,0);

        pdf.setFontSize(11);

        let fecha = new Date();

        pdf.text(

            "Fecha: " + fecha.toLocaleString(),

            15,

            30

        );

        //==============================
        // RESULTADO
        //==============================

        pdf.setFontSize(16);

        pdf.text(

            "Resultado obtenido",

            15,

            45

        );

        pdf.setFontSize(13);

        pdf.text(

            "f(x) = " + ultimoResultado,

            15,

            55

        );

        //==============================
        // PROCEDIMIENTO
        //==============================

        pdf.setFontSize(16);

        pdf.text(

            "Procedimiento",

            15,

            70

        );

        pdf.setFontSize(11);

        let texto = procedimiento.innerText;

        let lineas = pdf.splitTextToSize(texto,175);

        pdf.text(

            lineas,

            15,

            80

        );

        //==============================
        // GRAFICA
        //==============================

        if(grafica){

            let canvas = document.getElementById(
                "graficaInterpolacion"
            );

            let imagen = canvas.toDataURL("image/png");

            pdf.addPage();

            pdf.setFontSize(18);

            pdf.text(

                "Gráfica de Interpolación",

                15,

                20

            );

            pdf.addImage(

                imagen,

                "PNG",

                15,

                30,

                180,

                110

            );

        }

        //==============================
        // PIE
        //==============================

        pdf.setFontSize(10);

        pdf.setTextColor(120);

        pdf.text(

            "Generado automáticamente por Intermath.",

            15,

            285

        );

        pdf.save("Reporte_Interpolacion.pdf");

    });

});