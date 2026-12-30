/**
 * Archivo de carga de navbar
 *
 * @file load-navbar.js
 * @author Tania
 */
const navbarPath = window.location.pathname.includes("/html/pages/")
    ? "../../html/components/navbar.html"
    : "html/components/navbar.html";
fetch(navbarPath)
    .then(response => response.text())
    .then(navbarHTML => {
        const container = document.getElementById("navbar-container");
        container.innerHTML = navbarHTML;

        markCurrentPage(container);

        const navbar = document.getElementById("navbar");
        const trigger = document.querySelector(".navbar-trigger");       
        trigger.addEventListener("click", () => {           
            const x = navbar.classList.toggle("open");    
            if(x){
                trigger.title = 'Cerrar menú';
            }else{
                trigger.title = 'Abrir menú';
            }   
        });
    }
);

/**
 * Marca en el menú la página en la que está el visitante.
 *
 * @param {HTMLElement} container - Contenedor del navbar.
 * @returns {void}
 */
function markCurrentPage(container) {
    const currentPath = window.location.pathname.replace(/\/$/, "/index.html");
    container.querySelectorAll(".navbar-button").forEach(link => {
        const linkPath = new URL(link.getAttribute("href"), window.location.origin).pathname;
        if (linkPath === currentPath) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });
}
