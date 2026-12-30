/**
 * Componente de ayuda guiada de Tania's World.
 *
 * Cada sección agrega en su HTML:
 *   <div id="help-container" data-help="../../data/help/<seccion>.json"></div>
 * y este archivo carga el botón de ayuda y el recorrido de esa sección.
 * El JSON define el personaje (con sus poses) y los pasos del recorrido,
 * así cada sección puede tener su propio guía.
 *
 * @file help-guide.js
 * @author Tania Del Angel
 */
(() => {
    const helpContainer = document.getElementById("help-container");
    if (!helpContainer) {
        return;
    }
    const isInnerPage = window.location.pathname.includes("/html/pages/");
    const helpHtmlPath = isInnerPage
        ? "../../html/components/help-guide.html"
        : "html/components/help-guide.html";
    const helpDataPath = helpContainer.dataset.help;
    const storageKey = `tw-help-seen:${helpDataPath}`;

    let helpData = null;
    let currentStep = 0;
    let lastFocus = null;

    Promise.all([
        fetch(helpHtmlPath).then(response => response.text()),
        fetch(helpDataPath).then(response => response.json())
    ]).then(([helpHtml, data]) => {
        helpContainer.innerHTML = helpHtml;
        helpData = data;
        setupHelp();
    });

    /**
     * Conecta los botones y teclas del recorrido.
     *
     * @returns {void}
     */
    function setupHelp() {
        const helpButton = document.getElementById("help-button");
        document.getElementById("help-character").alt = helpData.character.name;
        document.getElementById("help-section").textContent = helpData.section;
        document.getElementById("help-button-subtitle").textContent = `Pregunta a ${helpData.character.name}`;

        helpButton.addEventListener("click", openHelp);
        document.getElementById("help-close").addEventListener("click", closeHelp);
        document.getElementById("help-previous").addEventListener("click", () => showStep(currentStep - 1));
        document.getElementById("help-next").addEventListener("click", () => {
            if (currentStep === helpData.steps.length - 1) {
                closeHelp();
            } else {
                showStep(currentStep + 1);
            }
        });
        document.addEventListener("keydown", event => {
            if (document.getElementById("help-guide").hidden) {
                return;
            }
            if (event.key === "Escape") {
                closeHelp();
            } else if (event.key === "ArrowRight" && currentStep < helpData.steps.length - 1) {
                showStep(currentStep + 1);
            } else if (event.key === "ArrowLeft" && currentStep > 0) {
                showStep(currentStep - 1);
            }
        }, true);
        window.addEventListener("resize", () => {
            if (!document.getElementById("help-guide").hidden) {
                placeStep(helpData.steps[currentStep]);
            }
        });

        if (!readSeen()) {
            helpButton.classList.add("help-button-new");
        }
        // Precarga las poses para que no parpadeen al cambiar de paso.
        Object.values(helpData.character.poses).forEach(src => {
            new Image().src = src;
        });
    }

    /**
     * Abre el recorrido desde el primer paso.
     *
     * @returns {void}
     */
    function openHelp() {
        lastFocus = document.activeElement;
        const helpGuide = document.getElementById("help-guide");
        helpGuide.hidden = false;
        document.body.classList.add("help-open");
        document.getElementById("help-button").classList.remove("help-button-new");
        saveSeen();
        showStep(0);
        requestAnimationFrame(() => helpGuide.classList.add("visible"));
        document.getElementById("help-next").focus();
    }

    /**
     * Cierra el recorrido y regresa el foco a donde estaba.
     *
     * @returns {void}
     */
    function closeHelp() {
        const helpGuide = document.getElementById("help-guide");
        helpGuide.classList.remove("visible");
        document.body.classList.remove("help-open");
        setTimeout(() => {
            helpGuide.hidden = true;
        }, 300);
        if (lastFocus) {
            lastFocus.focus();
        }
    }

    /**
     * Muestra un paso: pose del personaje, textos y elemento resaltado.
     *
     * @param {number} index - Paso a mostrar.
     * @returns {void}
     */
    function showStep(index) {
        const steps = helpData.steps;
        currentStep = Math.max(0, Math.min(index, steps.length - 1));
        const step = steps[currentStep];
        const isLast = currentStep === steps.length - 1;

        document.getElementById("help-character").src = helpData.character.poses[step.pose];
        document.getElementById("help-title").textContent = step.title;
        document.getElementById("help-text").textContent = step.text;
        document.getElementById("help-step").textContent = `${currentStep + 1}/${steps.length}`;
        document.getElementById("help-previous").hidden = currentStep === 0;
        document.getElementById("help-next").textContent = isLast ? "¡Entendido!" : "Siguiente";
        placeStep(step);
    }

    /**
     * Mueve el resaltado al elemento del paso y coloca al personaje
     * del lado contrario para no taparlo.
     *
     * @param {Object} step - Paso actual.
     * @returns {void}
     */
    function placeStep(step) {
        const spotlight = document.getElementById("help-spotlight");
        const companion = document.getElementById("help-companion");
        const target = step.target ? document.querySelector(step.target) : null;

        companion.classList.remove("left", "right", "center", "has-target", "place-top");
        if (!target) {
            spotlight.classList.add("empty");
            companion.classList.add("center");
            return;
        }
        const padding = 10;
        let rect = target.getBoundingClientRect();
        // En celular el elemento puede estar fuera de pantalla: lo acercamos primero.
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
            target.scrollIntoView({ block: "start" });
            rect = target.getBoundingClientRect();
        }
        spotlight.classList.remove("empty");
        spotlight.style.top = `${rect.top - padding}px`;
        spotlight.style.left = `${rect.left - padding}px`;
        spotlight.style.width = `${rect.width + padding * 2}px`;
        spotlight.style.height = `${rect.height + padding * 2}px`;

        const targetCenter = rect.left + rect.width / 2;
        companion.classList.add(targetCenter < window.innerWidth / 2 ? "right" : "left", "has-target");
        if (rect.top + rect.height / 2 > window.innerHeight / 2) {
            companion.classList.add("place-top");
        }
    }

    /**
     * Lee si el visitante ya abrió la ayuda de esta sección.
     *
     * @returns {boolean}
     */
    function readSeen() {
        try {
            return localStorage.getItem(storageKey) === "1";
        } catch {
            return false;
        }
    }

    /**
     * Guarda que el visitante ya abrió la ayuda de esta sección.
     *
     * @returns {void}
     */
    function saveSeen() {
        try {
            localStorage.setItem(storageKey, "1");
        } catch {
            // Sin localStorage la ayuda sigue funcionando, solo vuelve a brillar.
        }
    }
})();
