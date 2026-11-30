
const API_URL = "https://casalivr.uber.space/blumenwelt-api";

const token = sessionStorage.getItem("bw_admin_token");

const produktListe = document.getElementById("produktListe");
const meldung = document.getElementById("meldung");

// Prüfen, ob der Admin angemeldet ist
if (!token) {
    window.location.href = "admin.html";
}

// Einheitliche Header für geschützte Anfragen
function adminHeader() {
    return {
        "Authorization": `Bearer ${token}`
    };
}

// Bildadresse vervollständigen
function bildAdresse(bildUrl) {
    if (!bildUrl) return "";

    if (bildUrl.startsWith("http")) {
        return bildUrl;
    }

    return `https://casalivr.uber.space${bildUrl}`;
}

// Alle Produkte laden
async function ladeAlleProdukte() {
    try {
        meldung.textContent = "Produkte werden geladen...";

        const antwort = await fetch(`${API_URL}/admin/produkte`, {
            headers: adminHeader()
        });

        if (antwort.status === 401) {
            sessionStorage.removeItem("bw_admin_token");
            window.location.href = "admin.html";
            return;
        }

        if (!antwort.ok) {
            throw new Error("Produkte konnten nicht geladen werden.");
        }

        const produkte = await antwort.json();

        produktListe.replaceChildren();

        if (produkte.length === 0) {
            meldung.textContent = "Noch keine Produkte vorhanden.";
            return;
        }

        produkte.forEach(produkt => {
            const artikel = document.createElement("article");
            artikel.className = "produkt";

            // Produktbild
            const bild = document.createElement("img");
            bild.src = bildAdresse(produkt.bild_url);
            bild.alt = produkt.name;

            if (!produkt.bild_url) {
                bild.alt = "Kein Produktbild vorhanden";
            }

            // Produktinformationen
            const info = document.createElement("div");
            info.className = "produkt-info";

            const titel = document.createElement("h4");
            titel.textContent = produkt.name;

            const kategorie = document.createElement("p");
            kategorie.textContent = produkt.kategorie;

            const preis = document.createElement("p");
            preis.textContent = Number(produkt.preis).toLocaleString(
                "de-DE",
                {
                    style: "currency",
                    currency: "EUR"
                }
            );

            const status = document.createElement("span");
            status.className = produkt.aktiv
                ? "status aktiv"
                : "status inaktiv";

            status.textContent = produkt.aktiv
                ? "Aktiv"
                : "Deaktiviert";

            info.append(titel, kategorie, preis, status);

            // Aktionsbuttons
            const aktionen = document.createElement("div");
            aktionen.className = "aktion";

            const statusButton = document.createElement("button");

            statusButton.textContent = produkt.aktiv
                ? "Deaktivieren"
                : "Aktivieren";

            statusButton.addEventListener("click", () => {
                aendereStatus(produkt.id, !produkt.aktiv);
            });

            const loeschenButton = document.createElement("button");
            loeschenButton.className = "loeschen";
            loeschenButton.textContent = "Löschen";

            loeschenButton.addEventListener("click", () => {
                produktLoeschen(produkt.id, produkt.name);
            });

            aktionen.append(statusButton, loeschenButton);

            artikel.append(bild, info, aktionen);
            produktListe.appendChild(artikel);
        });

        meldung.textContent = `${produkte.length} Produkte gefunden.`;

    } catch (fehler) {
        console.error(fehler);
        meldung.textContent = fehler.message;
    }
}

// Produkt aktivieren oder deaktivieren
async function aendereStatus(id, aktiv) {
    try {
        const antwort = await fetch(
            `${API_URL}/produkte/${id}/status`,
            {
                method: "PATCH",
                headers: {
                    ...adminHeader(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ aktiv })
            }
        );

        if (!antwort.ok) {
            throw new Error("Status konnte nicht geändert werden.");
        }

        await ladeAlleProdukte();

    } catch (fehler) {
        meldung.textContent = fehler.message;
    }
}

// Produkt endgültig löschen
async function produktLoeschen(id, name) {
    const bestaetigung = confirm(
        `Möchtest du "${name}" wirklich endgültig löschen?`
    );

    if (!bestaetigung) return;

    try {
        const antwort = await fetch(`${API_URL}/produkte/${id}`, {
            method: "DELETE",
            headers: adminHeader()
        });

        if (!antwort.ok) {
            throw new Error("Produkt konnte nicht gelöscht werden.");
        }

        await ladeAlleProdukte();

    } catch (fehler) {
        meldung.textContent = fehler.message;
    }
}

// Abmelden
document.getElementById("logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem("bw_admin_token");
    window.location.href = "admin.html";
});

// Schaltfläche für neue Produkte
document.getElementById("neuesProduktButton").addEventListener("click", () => {
    meldung.textContent =
        "Das Formular zum Hinzufügen neuer Produkte bauen wir als nächsten Schritt.";
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
});

// Produkte beim Öffnen laden
ladeAlleProdukte();
