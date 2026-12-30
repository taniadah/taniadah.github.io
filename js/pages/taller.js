/**
 * Gestiona la lógica y comportamiento del módulo "El Taller".
 *
 * Este archivo se encarga de:
 * - Gestionar la selección de experiencias laborales.
 * - Cargar la información desde experiences.json.
 * - Actualizar dinámicamente el contenido de la experiencia.
 * - Gestionar la navegación de la experiencia.
 * - Mostrar la caja de herramientas y la tarjeta de cada herramienta.
 *
 * @file taller.js
 * @author Tania Del Angel
 */

import {
    TECHNOLOGIES_PER_PAGE,
    COMPANIES_ICONS,
    TECHNOLOGY_ICONS,
    TOOLS_ICONS,
    VISIBLE_TOOLS
} from "../constants/constanst_taller.js";


const companies = document.querySelectorAll(".trajectory-company");
const experienceView = document.querySelector(".experience-view");
const companyName = document.querySelector(".company-infoname");
const companyPeriod = document.querySelector(".company-infoperiod");
const companyIconCard = document.querySelector(".company-iconcard");
const aboutContent = document.getElementById("about-content");
const grownContent = document.getElementById("learning-content");
const rolesContent = document.querySelector(".roles-content");
const timeline = document.querySelector(".experience-timeline");
const workshop = document.querySelector(".workshop-container");
const technologiesContent = document.getElementById("tecnologies-content");
const technologyPrevious = document.getElementById("technology-previous");
const technologyNext = document.getElementById("technology-next");
const experienceBack = document.getElementById("experience-back");
const previousExperience = document.getElementById("previous-experience");
const nextExperience = document.getElementById("next-experience");
const paginationCurrent = document.getElementById("pagination-current");
const toolsGrid = document.getElementById("toolsGrid");
const toolsView = document.querySelector(".tools-view");
const toolsContent = document.querySelector(".tools-content");
const toolsClose = document.getElementById("tools-close");
const toolIcon = document.getElementById("tool-icon");
const toolName = document.getElementById("tool-name");
const toolDescription = document.getElementById("tool-description");
const toolCompaniesBox = document.getElementById("tool-companies-box");
const toolCompanies = document.getElementById("tool-companies");
const toolUsage = document.getElementById("tool-usage");
const toolHighlights = document.getElementById("tool-highlights");
const toolNote = document.getElementById("tool-note");
const toolCurrent = document.getElementById("tool-current");
const previousTool = document.getElementById("previous-tool");
const nextTool = document.getElementById("next-tool");
let currentTechnologyPage = 0;
let technologyPages = [];
let currentExperienceIndex = 0;
let experienceKeys = [];
let experiencesData = {};
let toolsData = {};
let toolsKeys = [];
let currentToolIndex = 0;
let lastToolButton = null;

fetch("../../data/experiences.json")
    .then(response => response.json())
    .then(experiences => {       
        experiencesData = experiences;
        experienceKeys = Object.keys(experiences);
        buildTimeline(experiences);
        companies.forEach(company => {
            company.addEventListener("click", () => {                                       
                workshop.classList.add("zooming");
                experienceView.hidden = false;
                setTimeout(() => {
                    experienceView.classList.add("visible");
                }, 300)
                  selectExperience(company.dataset.company, experiences);
            });
        });
    });

fetch("../../data/tools_data.json") 
    .then(response => response.json())
    .then(tools => {       
        toolsData = tools;
        toolsKeys = Object.keys(tools);
        renderTools(VISIBLE_TOOLS);
    });

technologyPrevious.addEventListener("click", () => {
    if (technologyPages.length === 0) {
        return;
    }
    currentTechnologyPage--;
    if (currentTechnologyPage < 0) {
        currentTechnologyPage = technologyPages.length - 1;
    }
    showTechnologyPage();
});
technologyNext.addEventListener("click", () => {
    if (technologyPages.length === 0) {
        return;
    }
    currentTechnologyPage++;
    if (currentTechnologyPage >= technologyPages.length) {
        currentTechnologyPage = 0;
    }
    showTechnologyPage();
});
previousExperience.addEventListener("click", () => {
    if (experienceKeys.length === 0) {
        return;
    }
    currentExperienceIndex--;
    if (currentExperienceIndex < 0) {
        currentExperienceIndex = experienceKeys.length - 1;
    }
    selectExperience(
        experienceKeys[currentExperienceIndex],
        experiencesData
    );
});
nextExperience.addEventListener("click", () => {
    if (experienceKeys.length === 0) {
        return;
    }

    currentExperienceIndex++;

    if (currentExperienceIndex >= experienceKeys.length) {
        currentExperienceIndex = 0;
    }

    selectExperience(
        experienceKeys[currentExperienceIndex],
        experiencesData
    );
});
setInterval(() => {
    if (technologyPages.length <= 1) {
        return;
    }
    currentTechnologyPage++;
    if (currentTechnologyPage >= technologyPages.length) {
        currentTechnologyPage = 0;
    }
    showTechnologyPage();
}, 4000);

experienceBack.addEventListener("click", () => {
    experienceView.classList.remove("visible");
    workshop.classList.remove("zooming");
    setTimeout(() => {
        experienceView.hidden = true;
    }, 500);
});
/**
 * Actualiza la tarjeta de experiencia con la información
 * correspondiente a la empresa seleccionada.
 *
 * @param {Object} companyData - Datos de la experiencia laboral.
 * @param {string} compName - Identificador de la empresa.
 * @returns {void}
 */
function fillExperience(companyData, compName) {  
    companyName.textContent = companyData.company;
    companyPeriod.textContent = companyData.period;
    aboutContent.textContent = companyData.about;
    grownContent.textContent = companyData.learning;
    companyIconCard.src = COMPANIES_ICONS.get(compName);
    rolesContent.innerHTML = "";
    companyData.roles.forEach(role => {
    const roleBlock = document.createElement("div");
    roleBlock.classList.add("role-block");
    roleBlock.innerHTML = `
        <h4 class="role-title">${role.title}</h4>
        <ul class="activities-list">
            ${role.activities
                .map(activity => `<li>${activity}</li>`)
                .join("")}
        </ul>
    `;
    rolesContent.appendChild(roleBlock);
    });
   // buildTechnologies(companyData.technologies);
   buildTechnologyPages(companyData.technologies);
}
/**
 * Divide las tecnologías de una experiencia en grupos
 * para mostrarlas de forma paginada en el carrusel.
 *
 * @param {string[]} technologies - Lista de tecnologías.
 * @returns {void}
 */
function buildTechnologyPages(technologies) {

    technologyPages = [];

    for (
        let i = 0;
        i < technologies.length;
        i += TECHNOLOGIES_PER_PAGE
    ) {
        technologyPages.push(
            technologies.slice(i, i + TECHNOLOGIES_PER_PAGE)
        );
    }
    currentTechnologyPage = 0;
    showTechnologyPage();
}
/**
 * Muestra el grupo de tecnologías correspondiente
 * a la página actual del carrusel.
 *
 * @returns {void}
 */
function showTechnologyPage() {
    technologiesContent.innerHTML = "";
    const currentPage = technologyPages[currentTechnologyPage];
    if (!currentPage) {
        return;
    }
    currentPage.forEach(technology => {
        const icon = TECHNOLOGY_ICONS.get(technology);
        if (!icon) {
            return;
        }
        const technologyItem = document.createElement("div");
        technologyItem.classList.add("technology-item");
        technologyItem.innerHTML = `
            <img
                src="${icon}"
                alt="${technology}"
                class="technology-icon"
            >
        `;
        technologiesContent.appendChild(technologyItem);
    });
}
/**
 * Construye la linea del tiempo de la experiencia.
 *
 * @param {string[]} technologies - Lista de tecnologías de la experiencia.
 * @returns {void}
 */
function buildTimeline(experiences) {
    timeline.innerHTML = "";
    Object.entries(experiences).forEach(([key, companyData], index) => {
        const item = document.createElement("div");
        item.classList.add("timeline-item");
        item.dataset.company = key;
        item.innerHTML = `
            <div class="timeline-node">
                <img 
                    src="${COMPANIES_ICONS.get(key)}" 
                    alt="${companyData.company}"
                >
            </div>
            <div class="timeline-info">
                <h3>${companyData.company}</h3>
                <p>${companyData.period}</p>
            </div>
        `;
        item.addEventListener("click", () => {
            selectExperience(key, experiences);
        });
        timeline.appendChild(item);
    });
}
/**
 * Da funcionalidad a la linea del tiempo.
 *
 * @param companyKey - key de la compania
 * @param experiences - mapa de las experiencias
 * @returns {void}
 */
function selectExperience(companyKey, experiences) {
    const companyData = experiences[companyKey];
    if (!companyData) {
        return;
    }
    currentExperienceIndex = experienceKeys.indexOf(companyKey);
    fillExperience(companyData, companyKey);
    highlightTimeline(companyKey);
    updatePagination(companyData.position);
}

/**
 * Función que resalta la empresa
 *
 * @param companyKey - key de la compania
 * @returns {void}
 */
function highlightTimeline(companyKey) {
    const timelineItems = document.querySelectorAll(".timeline-item");

    timelineItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.company === companyKey
        );
    });
}
/**
 * Función para actualizar la información según la paginación
 *
 * @param none
 * @returns {void}
 */
function updatePagination(position) {
    paginationCurrent.textContent =
        `${position}/${experienceKeys.length}`;
}


/**
 * Pinta en la caja de herramientas las primeras herramientas
 * de tools_data.json.
 *
 * @param {number} limit - Cantidad de herramientas visibles en la caja.
 * @returns {void}
 */
function renderTools(limit) {
    toolsGrid.innerHTML = "";
    toolsKeys.slice(0, limit).forEach(toolId => {
        const tool = toolsData[toolId];
        const button = document.createElement("button");
        button.classList.add("tool-button");
        button.innerHTML = `
            <span class="tool-slot">
                <img 
                    src="${TOOLS_ICONS.get(toolId)}"
                    alt="${tool.name}"
                >
            </span>
            <span class="tool-name">${tool.name}</span>
        `;
        button.addEventListener("click", () => {
            lastToolButton = button;
            openTool(toolId);
        });
        toolsGrid.appendChild(button);
    });
}

/**
 * Abre la tarjeta de herramientas con el mismo zoom
 * que usa la tarjeta de experiencia.
 *
 * @param {string} toolId - Key de la herramienta en tools_data.json.
 * @returns {void}
 */
function openTool(toolId) {
    workshop.classList.add("zooming");
    toolsView.hidden = false;
    fillTool(toolId);
    setTimeout(() => {
        toolsView.classList.add("visible");
        toolsClose.focus();
    }, 300);
}

/**
 * Cierra la tarjeta de herramientas y regresa al taller.
 *
 * @returns {void}
 */
function closeTool() {
    toolsView.classList.remove("visible");
    workshop.classList.remove("zooming");
    setTimeout(() => {
        toolsView.hidden = true;
        if (lastToolButton) {
            lastToolButton.focus();
        }
    }, 500);
}

/**
 * Llena la tarjeta con la información de una herramienta.
 *
 * @param {string} toolId - Key de la herramienta en tools_data.json.
 * @returns {void}
 */
function fillTool(toolId) {
    const tool = toolsData[toolId];
    if (!tool) {
        return;
    }
    currentToolIndex = toolsKeys.indexOf(toolId);

    toolIcon.src = TOOLS_ICONS.get(toolId) ?? "";
    toolIcon.alt = tool.name;
    toolName.textContent = tool.name;
    toolDescription.textContent = tool.shortDescription;
    toolUsage.textContent = tool.details.usage;
    toolNote.textContent = tool.details.note;

    toolHighlights.innerHTML = "";
    tool.details.highlights.forEach(highlight => {
        const item = document.createElement("li");
        item.textContent = highlight;
        toolHighlights.appendChild(item);
    });

    fillToolCompanies(tool.name);
    toolCurrent.textContent = `${currentToolIndex + 1}/${toolsKeys.length}`;
}

/**
 * Muestra los iconos de las empresas donde usé la herramienta,
 * cruzando su nombre con las tecnologías de experiences.json.
 *
 * @param {string} name - Nombre de la herramienta.
 * @returns {void}
 */
function fillToolCompanies(name) {
    toolCompanies.innerHTML = "";
    const companiesWithTool = Object.entries(experiencesData)
        .filter(([, companyData]) =>
            companyData.technologies.some(technology =>
                normalizeName(technology) === normalizeName(name)
            )
        );

    companiesWithTool.forEach(([companyKey, companyData]) => {
        const icon = document.createElement("img");
        icon.classList.add("tool-company");
        icon.src = COMPANIES_ICONS.get(companyKey);
        icon.alt = companyData.company;
        icon.title = companyData.company;
        toolCompanies.appendChild(icon);
    });
    toolCompaniesBox.hidden = companiesWithTool.length === 0;
}

/**
 * Normaliza un nombre para comparar "Salesforce CLI" con "SalesforceCLI".
 *
 * @param {string} name - Nombre a normalizar.
 * @returns {string}
 */
function normalizeName(name) {
    return name.toLowerCase().replace(/\s+/g, "");
}

/**
 * Cambia a la herramienta anterior o siguiente con un pequeño fundido.
 *
 * @param {number} step - -1 para la anterior, 1 para la siguiente.
 * @returns {void}
 */
function moveTool(step) {
    if (toolsKeys.length === 0) {
        return;
    }
    const nextIndex =
        (currentToolIndex + step + toolsKeys.length) % toolsKeys.length;
    toolsContent.classList.add("changing");
    setTimeout(() => {
        fillTool(toolsKeys[nextIndex]);
        toolsContent.classList.remove("changing");
    }, 200);
}

toolsClose.addEventListener("click", closeTool);
previousTool.addEventListener("click", () => moveTool(-1));
nextTool.addEventListener("click", () => moveTool(1));

document.addEventListener("keydown", event => {
    if (toolsView.hidden) {
        return;
    }
    if (event.key === "Escape") {
        closeTool();
    } else if (event.key === "ArrowLeft") {
        moveTool(-1);
    } else if (event.key === "ArrowRight") {
        moveTool(1);
    }
});
