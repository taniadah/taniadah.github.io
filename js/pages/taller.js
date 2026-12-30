/**
 * Gestiona la lógica y comportamiento del módulo "El Taller".
 *
 * Este archivo se encarga de:
 * - Gestionar la selección de experiencias laborales.
 * - Cargar la información desde experiences.json.
 * - Actualizar dinámicamente el contenido de la experiencia.
 * - Gestionar la navegación de la experiencia.
 * - Mostrar la caja de herramientas y la tarjeta de cada herramienta.
 * - Mostrar el tablero de certificaciones y su detalle.
 *
 * @file taller.js
 * @author Tania Del Angel
 */

import {
    TECHNOLOGIES_PER_PAGE,
    COMPANIES_ICONS,
    TECHNOLOGY_ICONS,
    TOOLS_ICONS,
    VISIBLE_TOOLS,
    TOOL_CATEGORIES,
    CERT_ISSUER_COLORS,
    CERT_TYPES,
    MONTHS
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
const toolCategory = document.getElementById("tool-category");
const toolsCarousel = document.getElementById("tools-carousel");
const toolsReturn = document.getElementById("tools-return");
const certsGrid = document.getElementById("certs-grid");
const certsHint = document.getElementById("certs-hint");
const certDetail = document.getElementById("cert-detail");
const certDetailClose = document.getElementById("cert-detail-close");
const certDetailBadge = document.getElementById("cert-detail-badge");
const certDetailName = document.getElementById("cert-detail-name");
const certDetailIssuer = document.getElementById("cert-detail-issuer");
const certDetailDate = document.getElementById("cert-detail-date");
const certDetailCredential = document.getElementById("cert-detail-credential");
const certDetailCode = document.getElementById("cert-detail-code");
const certDetailLink = document.getElementById("cert-detail-link");
const certTabs = document.querySelectorAll(".certs-tab");
const certPrevious = document.getElementById("cert-previous");
const certNext = document.getElementById("cert-next");
const certCounter = document.getElementById("cert-counter");
const adaDesk = document.getElementById("ada-desk");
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
let certificationsData = {};
let lastCertButton = null;
let currentCertGroup = "certificacion";
let certGroupKeys = [];
let currentCertIndex = 0;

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
        buildToolsCarousel();
    });

fetch("../../data/certifications.json")
    .then(response => response.json())
    .then(certifications => {
        certificationsData = certifications;
        const hasCertifications = Object.values(certifications)
            .some(cert => CERT_TYPES.includes(cert.type));
        selectCertGroup(hasCertifications ? "certificacion" : "curso");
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
        highlightCarousel(toolId);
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
    toolCategory.textContent = TOOL_CATEGORIES.get(tool.category) ?? tool.category;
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
    highlightCarousel(toolId);
}

/**
 * Construye el carrusel de herramientas debajo de la tarjeta,
 * con todas las herramientas de tools_data.json.
 *
 * @returns {void}
 */
function buildToolsCarousel() {
    toolsCarousel.innerHTML = "";
    toolsKeys.forEach(toolId => {
        const tool = toolsData[toolId];
        const item = document.createElement("button");
        item.classList.add("carousel-tool");
        item.dataset.tool = toolId;
        item.title = tool.name;
        item.innerHTML = `
            <span class="carousel-tool-slot"><img alt=""></span>
            <span class="carousel-tool-name"></span>
        `;
        item.querySelector("img").src = TOOLS_ICONS.get(toolId) ?? "";
        item.querySelector(".carousel-tool-name").textContent = tool.name;
        item.addEventListener("click", () => changeTool(toolId));
        toolsCarousel.appendChild(item);
    });
}

/**
 * Marca la herramienta activa en el carrusel y la centra.
 *
 * @param {string} toolId - Key de la herramienta activa.
 * @returns {void}
 */
function highlightCarousel(toolId) {
    toolsCarousel.querySelectorAll(".carousel-tool").forEach(item => {
        const isActive = item.dataset.tool === toolId;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-current", isActive ? "true" : "false");
        if (isActive && !toolsView.hidden) {
            const left = item.offsetLeft - (toolsCarousel.clientWidth - item.offsetWidth) / 2;
            toolsCarousel.scrollTo({ left, behavior: "smooth" });
        }
    });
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
    changeTool(toolsKeys[nextIndex]);
}

/**
 * Cambia la herramienta de la tarjeta con un pequeño fundido.
 *
 * @param {string} toolId - Key de la herramienta a mostrar.
 * @returns {void}
 */
function changeTool(toolId) {
    toolsContent.classList.add("changing");
    setTimeout(() => {
        fillTool(toolId);
        toolsContent.classList.remove("changing");
    }, 200);
}

toolsClose.addEventListener("click", closeTool);
toolsReturn.addEventListener("click", closeTool);
previousTool.addEventListener("click", () => moveTool(-1));
nextTool.addEventListener("click", () => moveTool(1));

document.addEventListener("keydown", event => {
    if (toolsView.hidden) {
        if (!certDetail.hidden && document.body.classList.contains("help-open") === false) {
            if (event.key === "Escape") {
                closeCertification();
            } else if (event.key === "ArrowLeft") {
                moveCertification(-1);
            } else if (event.key === "ArrowRight") {
                moveCertification(1);
            }
        }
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

/**
 * Indica si una certificación va en la pestaña "Certificaciones" o "Cursos".
 *
 * @param {Object} cert - Datos de la certificación.
 * @returns {string} "certificacion" o "curso".
 */
function certGroupOf(cert) {
    return CERT_TYPES.includes(cert.type) ? "certificacion" : "curso";
}

/**
 * Cambia de pestaña y pinta sus insignias.
 *
 * @param {string} group - "certificacion" o "curso".
 * @returns {void}
 */
function selectCertGroup(group) {
    currentCertGroup = group;
    certTabs.forEach(tab => {
        tab.setAttribute("aria-selected", tab.dataset.group === group ? "true" : "false");
    });
    certGroupKeys = Object.keys(certificationsData)
        .filter(certId => certGroupOf(certificationsData[certId]) === group);
    if (!certDetail.hidden) {
        closeCertification();
    }
    renderCertifications();
}

/**
 * Pinta las insignias de la pestaña actual.
 *
 * @returns {void}
 */
function renderCertifications() {
    certsGrid.innerHTML = "";
    certsGrid.classList.toggle("few", certGroupKeys.length <= 3);
    certGroupKeys.forEach(certId => {
        const cert = certificationsData[certId];
        const button = document.createElement("button");
        button.classList.add("cert-button");
        button.title = cert.name;
        button.setAttribute("aria-label", `${cert.name}, ${cert.issuer}`);
        button.appendChild(buildBadge(cert));
        const caption = document.createElement("span");
        caption.classList.add("cert-caption");
        caption.textContent = cert.caption;
        button.appendChild(caption);
        button.addEventListener("click", () => {
            lastCertButton = button;
            openCertification(certId);
        });
        certsGrid.appendChild(button);
    });
}

/**
 * Crea el marco de una insignia: la imagen oficial dentro de un marco
 * de madera y papel o, si no hay imagen, un hexágono con el color
 * de quien la emite.
 *
 * @param {Object} cert - Datos de la certificación.
 * @param {HTMLElement} [frame] - Elemento a reutilizar.
 * @returns {HTMLElement}
 */
function buildBadge(cert, frame = document.createElement("span")) {
    frame.classList.add("cert-frame");
    frame.innerHTML = "";
    if (cert.badgeImage) {
        const image = document.createElement("img");
        image.classList.add("cert-frame-image");
        image.src = cert.badgeImage;
        image.alt = "";
        frame.appendChild(image);
        return frame;
    }
    const badge = document.createElement("span");
    badge.classList.add("cert-badge");
    badge.style.setProperty("--badge-color", CERT_ISSUER_COLORS.get(cert.issuer) ?? "#1B2662");
    const label = document.createElement("span");
    label.classList.add("cert-badge-label");
    label.classList.toggle("long", cert.badgeLabel.length > 6);
    label.textContent = cert.badgeLabel;
    badge.appendChild(label);
    frame.appendChild(badge);
    return frame;
}

/**
 * Convierte "31-05-2026" en "31 de mayo de 2026".
 * Si la fecha viene en otro formato, la deja tal cual.
 *
 * @param {string} date - Fecha del JSON.
 * @returns {string}
 */
function formatCertDate(date) {
    const match = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(date);
    if (!match) {
        return date;
    }
    const month = MONTHS[Number(match[2]) - 1];
    return month ? `${Number(match[1])} de ${month} de ${match[3]}` : date;
}

/**
 * Agrega https:// a un enlace que no lo tiene (ej. "sforce.co/verifycerts").
 *
 * @param {string} url - Enlace del JSON.
 * @returns {string}
 */
function normalizeUrl(url) {
    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

/**
 * Muestra el detalle de una certificación dentro del mismo tablero.
 * Los datos vacíos (fecha, código o enlace) no se muestran.
 *
 * @param {string} certId - Key de la certificación.
 * @returns {void}
 */
function openCertification(certId) {
    const cert = certificationsData[certId];
    if (!cert) {
        return;
    }
    currentCertIndex = certGroupKeys.indexOf(certId);
    buildBadge(cert, certDetailBadge);
    certDetailName.textContent = cert.name;
    certDetailIssuer.textContent = `${cert.type} · ${cert.issuer}`;
    certDetailDate.textContent = cert.date ? `Obtenida: ${formatCertDate(cert.date)}` : "";
    certDetailDate.hidden = !cert.date;
    certDetailCode.textContent = cert.credentialId;
    certDetailCredential.hidden = !cert.credentialId;
    certDetailLink.hidden = !cert.verifyUrl;
    if (cert.verifyUrl) {
        certDetailLink.href = normalizeUrl(cert.verifyUrl);
    } else {
        certDetailLink.removeAttribute("href");
    }
    certCounter.textContent = `${currentCertIndex + 1}/${certGroupKeys.length}`;
    const single = certGroupKeys.length <= 1;
    certPrevious.hidden = single;
    certNext.hidden = single;

    const wasHidden = certDetail.hidden;
    certsGrid.hidden = true;
    certsHint.hidden = true;
    certDetail.hidden = false;
    certDetail.parentElement.classList.add("detail-open");
    if (wasHidden) {
        certDetailClose.focus();
    }
}

/**
 * Pasa a la certificación anterior o siguiente de la misma pestaña.
 *
 * @param {number} step - -1 para la anterior, 1 para la siguiente.
 * @returns {void}
 */
function moveCertification(step) {
    if (certGroupKeys.length <= 1) {
        return;
    }
    const nextIndex =
        (currentCertIndex + step + certGroupKeys.length) % certGroupKeys.length;
    certDetail.classList.remove("sliding");
    void certDetail.offsetWidth;
    certDetail.classList.add("sliding");
    openCertification(certGroupKeys[nextIndex]);
    lastCertButton = certsGrid.children[nextIndex] ?? lastCertButton;
}

/**
 * Cierra el detalle y regresa al tablero de insignias.
 *
 * @returns {void}
 */
function closeCertification() {
    certDetail.hidden = true;
    certDetail.parentElement.classList.remove("detail-open");
    certsGrid.hidden = false;
    certsHint.hidden = false;
    if (lastCertButton && document.body.contains(lastCertButton)) {
        lastCertButton.focus();
    }
}

certDetailClose.addEventListener("click", closeCertification);
certPrevious.addEventListener("click", () => moveCertification(-1));
certNext.addEventListener("click", () => moveCertification(1));
certTabs.forEach(tab => {
    tab.addEventListener("click", () => selectCertGroup(tab.dataset.group));
});

// Ada en su escritorio también abre la ayuda.
adaDesk.addEventListener("click", () => {
    document.getElementById("help-button")?.click();
});

/**
 * Escenas que usa la ayuda de Ada para llevar al visitante
 * a cada parte del Taller mientras le explica.
 */
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

window.TaniaWorldHelp = {
    scenes: {
        taller() {
            let closed = false;
            if (!experienceView.hidden) {
                experienceBack.click();
                closed = true;
            }
            if (!toolsView.hidden) {
                closeTool();
                closed = true;
            }
            if (!certDetail.hidden) {
                closeCertification();
            }
            return wait(closed ? 600 : 0);
        },
        experience() {
            if (!toolsView.hidden) {
                closeTool();
            }
            if (experienceView.hidden) {
                companies[0].click();
                return wait(900);
            }
            return wait(0);
        },
        tool() {
            if (!experienceView.hidden) {
                experienceBack.click();
            }
            if (toolsView.hidden && toolsKeys.length > 0) {
                lastToolButton = toolsGrid.querySelector(".tool-button");
                openTool(toolsKeys[0]);
                return wait(900);
            }
            return wait(0);
        },
        cert() {
            if (!experienceView.hidden) {
                experienceBack.click();
            }
            if (!toolsView.hidden) {
                closeTool();
            }
            if (certDetail.hidden) {
                if (certGroupKeys.length === 0) {
                    selectCertGroup(currentCertGroup === "certificacion" ? "curso" : "certificacion");
                }
                lastCertButton = certsGrid.querySelector(".cert-button");
                openCertification(certGroupKeys[0]);
            }
            return wait(150);
        }
    }
};
