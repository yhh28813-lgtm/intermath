document.addEventListener("DOMContentLoaded", () => {

    /*=========================================
            RESPLANDOR DEL CEREBRO
    =========================================*/

    const cerebro = document.querySelector(".cerebro");

    if (cerebro) {

        setInterval(() => {

            cerebro.style.boxShadow =
                "0 0 40px rgba(255,107,0,.65)";

            setTimeout(() => {

                cerebro.style.boxShadow =
                    "0 12px 30px rgba(255,107,0,.35)";

            }, 500);

        }, 2200);

    }
    /*=========================================
        APARICIÓN AL HACER SCROLL
=========================================*/

const cards = document.querySelectorAll(".card");

const observador = new IntersectionObserver((entradas)=>{

    entradas.forEach((entrada)=>{

        if(entrada.isIntersecting){

            entrada.target.classList.add("visible");

        }

    });

},{

    threshold:.2

});

cards.forEach((card)=>{

    observador.observe(card);

});

/*=========================================
        MOVIMIENTO HERO CARD
=========================================*/

const heroCard = document.querySelector(".hero-card");

if(heroCard){

    document.addEventListener("mousemove",(e)=>{

        let x = (window.innerWidth/2 - e.clientX)/40;

        let y = (window.innerHeight/2 - e.clientY)/40;

        heroCard.style.transform =

        `rotateY(${-x}deg)
         rotateX(${y}deg)`;

    });

}

});