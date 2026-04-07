const STORAGE_KEY = "ets_cours_statuts";
const STATUT_NEXT = { restant: "en_cours", en_cours: "complete", complete: "restant" };
const CAT_LIMITS  = { complementaire: 1, optionnel: 7 };
const CAT_LABELS  = {
    obligatoire_general:   "Obligatoires généraux",
    obligatoire_programme: "Obligatoires programme",
    complementaire:        "Complémentaires — 1 à choisir",
    optionnel:             "Optionnels — 7 à choisir"
};
const STATUT_PILL = {
    restant:    "Restant",
    en_cours:   "En cours",
    complete:   "Complété",
    verrouille: "Quota atteint",
    bloque:     "Bloqué"
};

let allCours = [], statuts = {}, filtreActif = "tous";

function getStatut(id)        { return statuts[id] || "restant"; }
function chargerStatuts()     { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : {}; }
function sauvegarderStatuts() { localStorage.setItem(STORAGE_KEY, JSON.stringify(statuts)); }
function prerequisCompletes(c){ return c.prerequisites.every(p => getStatut(p) === "complete"); }

function isVerrouille(cours) {
    if (getStatut(cours.id) !== "restant") return false;
    const lim = CAT_LIMITS[cours.category];
    if (!lim) return false;
    const actifs = allCours.filter(c => c.category === cours.category && getStatut(c.id) !== "restant").length;
    return actifs >= lim;
}

function calculerCreditsRequis() {
    const oblig = allCours
        .filter(c => c.category === "obligatoire_general" || c.category === "obligatoire_programme")
        .reduce((s, c) => s + c.credits, 0);
    const chosenComp = allCours.find(c => c.category === "complementaire" && getStatut(c.id) !== "restant");
    const compCr = chosenComp ? chosenComp.credits : 3;
    const chosenOpts = allCours.filter(c => c.category === "optionnel" && getStatut(c.id) !== "restant").slice(0, 7);
    const optCr = chosenOpts.reduce((s, c) => s + c.credits, 0) + Math.max(0, 7 - chosenOpts.length) * 3;
    return oblig + compCr + optCr;
}

function calculerCreditsCompletes() {
    const oblig = allCours
        .filter(c => (c.category === "obligatoire_general" || c.category === "obligatoire_programme") && getStatut(c.id) === "complete")
        .reduce((s, c) => s + c.credits, 0);
    const compCr = allCours
        .filter(c => c.category === "complementaire" && getStatut(c.id) === "complete")
        .slice(0, 1).reduce((s, c) => s + c.credits, 0);
    const optCr = allCours
        .filter(c => c.category === "optionnel" && getStatut(c.id) === "complete")
        .slice(0, 7).reduce((s, c) => s + c.credits, 0);
    return oblig + compCr + optCr;
}

function calculerCatProgress(cat) {
    const list = allCours.filter(c => c.category === cat);
    const lim  = CAT_LIMITS[cat] || list.length;
    const done = list.filter(c => getStatut(c.id) === "complete").length;
    return { total: list.length, completes: done, limit: lim };
}

function renderStats() {
    const cr  = calculerCreditsRequis();
    const cc  = calculerCreditsCompletes();
    const pct = cr > 0 ? Math.min(100, Math.round(cc / cr * 100)) : 0;

    document.getElementById("nb-complete").textContent     = allCours.filter(c => getStatut(c.id) === "complete").length;
    document.getElementById("nb-en-cours").textContent     = allCours.filter(c => getStatut(c.id) === "en_cours").length;
    document.getElementById("nb-restant").textContent      = Math.max(0, cr - cc);
    document.getElementById("credits-complete").textContent = cc;
    document.getElementById("credits-requis").textContent   = cr;
    document.getElementById("progress-bar").style.width    = pct + "%";
    document.getElementById("progress-pct").textContent    = pct + "%";

    for (const cat of Object.keys(CAT_LABELS)) {
        const p      = calculerCatProgress(cat);
        const catPct = Math.min(100, Math.round(p.completes / p.limit * 100));
        const countEl = document.getElementById("cat-count-" + cat);
        const barEl   = document.getElementById("cat-bar-"   + cat);
        if (countEl) countEl.textContent  = `${p.completes}/${p.limit}`;
        if (barEl)   barEl.style.width    = catPct + "%";
    }
}

function coursFiltres() {
    if (filtreActif === "tous") return allCours;
    if (CAT_LABELS[filtreActif]) return allCours.filter(c => c.category === filtreActif);
    return allCours.filter(c => getStatut(c.id) === filtreActif);
}

function renderCard(cours) {
    const statut     = getStatut(cours.id);
    const bloque     = statut === "restant" && !prerequisCompletes(cours);
    const verrouille = statut === "restant" && !bloque && isVerrouille(cours);
    let cardState    = statut;
    if (bloque)     cardState = "bloque";
    if (verrouille) cardState = "verrouille";

    const disabled      = bloque || verrouille;
    const onclickAttr   = disabled ? "" : `onclick="changerStatut('${cours.id}')"`;

    const prereqHtml = cours.prerequisites.length === 0
        ? '<span class="no-prereq">Aucun</span>'
        : cours.prerequisites.map(p => {
            const done = getStatut(p) === "complete";
            return `<span class="prereq-badge ${done ? "done" : "missing"}">${p}</span>`;
          }).join("");

    const notesHtml = cours.notes
        ? `<div class="card-note">⚠ ${cours.notes}</div>`
        : "";

    const lockedMsg = verrouille
        ? `<div class="card-locked-msg">Quota atteint pour cette catégorie</div>`
        : bloque
        ? `<div class="card-locked-msg">Préalables manquants : ${cours.prerequisites.filter(p => getStatut(p) !== "complete").join(", ")}</div>`
        : "";

    return `
    <div class="cours-card" data-statut="${cardState}" data-cat="${cours.category}" ${onclickAttr}>
        <div class="card-content">
            <div class="card-top">
                <span class="cours-id">${cours.id}</span>
                <span class="cours-name">${cours.name}</span>
            </div>
            <div class="card-bottom">
                <span class="credits-text">${cours.credits} cr.</span>
                <div class="card-prereqs">Prérequis : ${prereqHtml}</div>
                ${notesHtml}
                ${lockedMsg}
            </div>
        </div>
        <div class="statut-pill">${STATUT_PILL[cardState]}</div>
    </div>`;
}

function renderCours() {
    const liste     = coursFiltres();
    const container = document.getElementById("cours-liste");

    if (liste.length === 0) {
        container.innerHTML = '<p class="empty-msg">Aucun cours dans cette catégorie.</p>';
        return;
    }

    let html = "";
    if (filtreActif === "tous") {
        for (const cat of Object.keys(CAT_LABELS)) {
            const group = liste.filter(c => c.category === cat);
            if (!group.length) continue;
            const p = calculerCatProgress(cat);
            html += `<div class="section-header" data-cat="${cat}">
                <span class="section-title">${CAT_LABELS[cat]}</span>
                <span class="section-count">${p.completes}/${p.limit}</span>
            </div>`;
            html += group.map(renderCard).join("");
        }
    } else {
        html = liste.map(renderCard).join("");
    }

    container.innerHTML = html;
}

function changerStatut(id) {
    const cours  = allCours.find(c => c.id === id);
    const statut = getStatut(id);
    if (statut === "restant" && (isVerrouille(cours) || !prerequisCompletes(cours))) return;
    statuts[id] = STATUT_NEXT[statut];
    sauvegarderStatuts();
    renderStats();
    renderCours();
}

function setFiltre(filtre) {
    filtreActif = filtre;
    document.querySelectorAll("[data-filtre]").forEach(el => {
        el.classList.toggle("actif", el.dataset.filtre === filtre);
    });
    renderCours();
}

function resetTout() {
    if (!confirm("Réinitialiser tous les statuts ? Cette action est irréversible.")) return;
    statuts = {};
    sauvegarderStatuts();
    renderStats();
    renderCours();
}

fetch("cours.json")
    .then(r => r.json())
    .then(data => {
        allCours = data;
        statuts  = chargerStatuts();
        renderStats();
        renderCours();
    });
