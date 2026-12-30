/**
 * Componente de ayuda guiada de Tania's World.
 *
 * Cada sección agrega en su HTML:
 *   <div id="help-container" data-help="../../data/help/<seccion>.json"></div>
 * y este archivo carga el botón de ayuda y el recorrido de esa sección.
 * El JSON define el personaje (con sus poses) y los pasos del recorrido,
 * así cada sección puede tener su propio guía.
 *
 * Cada paso puede tener:
 * - target: selector del elemento a resaltar.
 * - scene: estado de la sección que necesita el paso (ej. "tool").
 *   La sección registra cómo llegar a cada escena en
 *   window.TaniaWorldHelp.scenes = { nombre: () => Promise }.
 * - try: selector que el visitante puede tocar para practicar;
 *   al tocarlo, el recorrido avanza solo.
 * - compact: true para mostrar solo la burbuja, sin el personaje.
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
    const SCENE_DELAY = 950;

    let helpData = null;
    let currentStep = 0;
    let stepToken = 0;
    let lastFocus = null;

    Promise.all([
        fetch(helpHtmlPath).then(response => response.text()),
        fetch(helpDataPath).then(response => response.json())
    ]).then(([helpHtml, data]) => {
        helpContainer.innerHTML = helpHtml;
        helpData = data;
        setupHelp();
    });

    const byId = id => document.getElementById(id);
    const isOpen = () => !byId("help-guide").hidden;

    /**
     * Conecta los botones y teclas del recorrido.
     *
     * @returns {void}
     */
    function setupHelp() {
        const helpButton = byId("help-button");
        byId("help-character").alt = helpData.character.name;
        byId("help-section").textContent = helpData.section;
        byId("help-button-subtitle").textContent = `Pregunta a ${helpData.character.name}`;

        helpButton.addEventListener("click", openHelp);
        byId("help-close").addEventListener("click", closeHelp);
        byId("help-previous").addEventListener("click", () => showStep(currentStep - 1));
        byId("help-next").addEventListener("click", nextStep);

        // Las teclas del recorrido no deben mover las tarjetas que están detrás.
        window.addEventListener("keydown", event => {
            if (!isOpen()) {
                return;
            }
            const handled = ["Escape", "ArrowLeft", "ArrowRight"].includes(event.key);
            if (event.key === "Escape") {
                closeHelp();
            } else if (event.key === "ArrowRight") {
                nextStep();
            } else if (event.key === "ArrowLeft" && currentStep > 0) {
                showStep(currentStep - 1);
            }
            if (handled) {
                event.stopPropagation();
                event.preventDefault();
            }
        }, true);

        // Cuando el visitante practica lo que dice el paso, avanzamos solos.
        document.addEventListener("click", event => {
            const step = isOpen() ? helpData.steps[currentStep] : null;
            if (step?.try && event.target.closest(step.try)) {
                const token = ++stepToken;
                byId("help-guide").classList.add("waiting");
                setTimeout(() => {
                    if (token === stepToken) {
                        showStep(currentStep + 1);
                    }
                }, SCENE_DELAY);
            }
        }, true);

        window.addEventListener("resize", () => {
            if (isOpen()) {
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
        const helpGuide = byId("help-guide");
        helpGuide.hidden = false;
        document.body.classList.add("help-open");
        byId("help-button").classList.remove("help-button-new");
        saveSeen();
        showStep(0);
        requestAnimationFrame(() => helpGuide.classList.add("visible"));
    }

    /**
     * Cierra el recorrido, regresa la sección a su vista inicial
     * y devuelve el foco a donde estaba.
     *
     * @returns {void}
     */
    function closeHelp() {
        stepToken++;
        const helpGuide = byId("help-guide");
        helpGuide.classList.remove("visible", "interactive", "waiting");
        document.body.classList.remove("help-open");
        goToScene(helpData.closeScene);
        setTimeout(() => {
            helpGuide.hidden = true;
        }, 300);
        if (lastFocus && document.body.contains(lastFocus)) {
            lastFocus.focus();
        }
    }

    /**
     * Avanza un paso, o cierra en el último.
     *
     * @returns {void}
     */
    function nextStep() {
        if (currentStep === helpData.steps.length - 1) {
            closeHelp();
        } else {
            showStep(currentStep + 1);
        }
    }

    /**
     * Lleva la sección a la escena que pide un paso.
     *
     * @param {string} [scene] - Nombre de la escena.
     * @returns {Promise<void>}
     */
    function goToScene(scene) {
        const scenes = window.TaniaWorldHelp?.scenes;
        if (!scene || !scenes || !scenes[scene]) {
            return Promise.resolve();
        }
        return Promise.resolve(scenes[scene]());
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
        const token = ++stepToken;
        const isLast = currentStep === steps.length - 1;
        const helpGuide = byId("help-guide");

        helpGuide.classList.remove("waiting");
        helpGuide.classList.toggle("interactive", Boolean(step.try));
        byId("help-character").src = helpData.character.poses[step.pose];
        byId("help-title").textContent = step.title;
        byId("help-text").textContent = step.text;
        byId("help-try").hidden = !step.try;
        byId("help-step").textContent = `${currentStep + 1}/${steps.length}`;
        byId("help-previous").hidden = currentStep === 0;
        byId("help-next").textContent = isLast ? "¡Entendido!" : "Siguiente";

        goToScene(step.scene).then(() => {
            if (token !== stepToken) {
                return;
            }
            placeStep(step);
            byId("help-next").focus({ preventScroll: true });
        });
    }

    /**
     * Mueve el resaltado al elemento del paso y coloca al personaje
     * del lado contrario para no taparlo.
     *
     * @param {Object} step - Paso actual.
     * @returns {void}
     */
    function placeStep(step) {
        const spotlight = byId("help-spotlight");
        const companion = byId("help-companion");
        const target = step.target ? document.querySelector(step.target) : null;

        companion.classList.remove("left", "right", "center", "has-target", "place-top", "compact", "wide-target");
        companion.classList.toggle("compact", Boolean(step.compact));
        companion.style.top = "";
        if (!target) {
            spotlight.classList.add("empty");
            companion.classList.add("center");
            return;
        }
        const padding = 10;
        let rect = target.getBoundingClientRect();
        // El elemento puede estar fuera de pantalla (sobre todo en celular).
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
            target.scrollIntoView({ block: "center" });
            rect = target.getBoundingClientRect();
        }
        spotlight.classList.remove("empty");
        spotlight.style.top = `${rect.top - padding}px`;
        spotlight.style.left = `${rect.left - padding}px`;
        spotlight.style.width = `${rect.width + padding * 2}px`;
        spotlight.style.height = `${rect.height + padding * 2}px`;

        const targetCenter = rect.left + rect.width / 2;
        companion.classList.add(targetCenter < window.innerWidth / 2 ? "right" : "left", "has-target");
        const isWide = rect.width > window.innerWidth * 0.45;
        if (step.compact && window.innerWidth > 1100 && !isWide) {
            // En pantallas grandes la burbuja va a un lado, a la altura del elemento.
            const bubbleHeight = 260;
            const top = Math.min(Math.max(rect.top - 20, 16), window.innerHeight - bubbleHeight);
            companion.style.top = `${top}px`;
        } else if (rect.top + rect.height / 2 > window.innerHeight / 2) {
            companion.classList.add("place-top");
        }
        if (step.compact && isWide) {
            companion.classList.add("wide-target");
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
