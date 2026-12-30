/**
 * Constantes y configuraciones utilizadas por el módulo "El Taller".
 *
 * Contiene:
 * - Configuración del carrusel de tecnologías.
 * - Mapeo de empresas e iconos.
 * - Mapeo de tecnologías e iconos.
 *
 * @file constanst_taller.js
 * @author Tania Del Angel
 */
export const TECHNOLOGIES_PER_PAGE = 4;
export const VISIBLE_TOOLS = 6;
export const COMPANIES_ICONS = new Map([
  ["rica", "../../assets/icons/coca_icon.png"],
  ["bluetab", "../../assets/icons/bluetab_exp.png"],
]);
export const TECHNOLOGY_ICONS = new Map([
    ["Apex", "../../assets/icons/apex_card.png"],
    ["Aura", "../../assets/icons/aura_card.png"],
    ["C#", "../../assets/icons/csharp_card.png"],
    ["CSS", "../../assets/icons/css_card.png"],
    ["Flows", "../../assets/icons/flows_card.png"],
    ["Git", "../../assets/icons/git_card.png"],
    ["HTML", "../../assets/icons/html_card.png"],
    ["Java", "../../assets/icons/java_card.png"],
    ["JavaScript", "../../assets/icons/js_card.png"],
    ["Jira","../../assets/icons/jira_card.png"],
    ["LWC", "../../assets/icons/lwc_card.png"],
    ["MySQL", "../../assets/icons/mysql_card.png"],
    ["PHP", "../../assets/icons/php_card.png"],
    ["Python", "../../assets/icons/python_card.png"],
    ["Salesforce", "../../assets/icons/salesforce_card.png"],
    ["SalesforceCLI", "../../assets/icons/cli_card.png"],
    ["SOQL", "../../assets/icons/soql_card.png"],
    ["SQL Server", "../../assets/icons/sqlserver_card.png"],
    ["SQLite", "../../assets/icons/sqlite_card.png"],
    ["VS Code", "../../assets/icons/vscode_card.png"],
    ["Windows Server", "../../assets/icons/ws_card.png"],
    ["Xamarin", "../../assets/icons/xamarin_card.png"],
]);

export const TOOLS_ICONS = new Map([
    ["apex", "../../assets/icons/apex_cozy.png"],
    ["aura", "../../assets/icons/aura_cozy.png"],
    ["csharp", "../../assets/icons/csharp_cozy.png"],
    ["css", "../../assets/icons/css_cozy.png"],
    ["flows", "../../assets/icons/flows_cozy.png"],
    ["git", "../../assets/icons/git_cozy.png"],
    ["html", "../../assets/icons/html_cozy.png"],
    ["java", "../../assets/icons/java_cozy.png"],
    ["javascript", "../../assets/icons/js_cozy.png"],
    ["jira","../../assets/icons/jira_card.png"], // TODO: cambiar por jira_cozy.png cuando exista,
    ["lwc", "../../assets/icons/lwc_cozy.png"],
    ["mysql", "../../assets/icons/mysql_cozy.png"],
    ["php", "../../assets/icons/php_cozy.png"],
    ["python", "../../assets/icons/python_cozy.png"],
    ["salesforce", "../../assets/icons/salesforce_cozy.png"],
    ["salesforcecli", "../../assets/icons/cli_cozy.png"],
    ["soql", "../../assets/icons/soql_cozy.png"],
    ["sqlserver", "../../assets/icons/sql_server_cozy.png"],
    ["sqlite", "../../assets/icons/sqlite_card.png"], // TODO: cambiar por sqlite_cozy.png cuando exista
    ["windowsserver", "../../assets/icons/ws_cozy.png"],
    ["xamarin", "../../assets/icons/xamarin_cozy.png"],
]);

export const TOOL_CATEGORIES = new Map([
    ["technology", "Tecnología"],
]);

/* Colores de cada insignia de curso según quien la emite (paleta cozy del Taller) */
export const CERT_ISSUER_COLORS = new Map([
    ["Cisco Networking Academy", "#2f4f7a"],
    ["Santander", "#9a3b2e"],
    ["Bedu", "#4c6b4a"],
    ["SCRUMstudy", "#b7862f"],
]);

/* Tipos que se muestran en la pestaña "Certificaciones"; el resto va en "Cursos" */
export const CERT_TYPES = ["Certificado", "Certificación"];

export const MONTHS = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];
