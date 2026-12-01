
const API_URL = "https://casalivr.uber.space/blumenwelt-api";

const token = sessionStorage.getItem("bw_admin_token");


// ID des Produkts, das gerade bearbeitet wird
let bearbeiteteProduktId = null;
let bearbeitetesProdukt = null;

// Produktdaten ins Formular laden
function bearbeiteProdukt(produkt) {

    // Produkt-ID merken
    bearbeiteteProduktId = produkt.id;
    bearbeitetesProdukt = produkt;

    // Vorhandene Daten ins Formular einsetzen
    document.getElementById("produktName").value = produkt.name;

    document.getElementById("produktKategorie").value = produkt.kategorie;

    document.getElementById("produktBeschreibung").value =
        produkt.beschreibung || "";

    document.getElementById("produktPreis").value = produkt.preis;

    document.getElementById("produktLagerbestand").value =
        produkt.lagerbestand;

    document.getElementById("produktAktiv").checked = produkt.aktiv;

    // Bildfeld leeren: Ein neues Bild ist optional
    document.getElementById("produktBild").value = "";

    // Hinweis anzeigen
    document.getElementById("formularMeldung").textContent =
        "Du bearbeitest jetzt: " + produkt.name;

    // Zum Formular scrollen
    document.getElementById("produktFormular").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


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
// Bildadresse vervollständigen
function bildAdresse(bildUrl) {
    if (!bildUrl) return "";

    if (bildUrl.startsWith("http")) {
        return bildUrl;
    }

    return `${API_URL}${bildUrl}`;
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


            // Produkt bearbeiten
            const bearbeitenButton = document.createElement("button");

            bearbeitenButton.textContent = "Bearbeiten";

            bearbeitenButton.addEventListener("click", () => {
                bearbeiteProdukt(produkt);
            });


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

            aktionen.append(
                bearbeitenButton,
                statusButton,
                loeschenButton
            );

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
            `${API_URL}/produkte/${id}/status?aktiv=${aktiv}`,
            {
                method: "PATCH",
                headers: adminHeader()
            }
        );

        if (!antwort.ok) {
            const fehler = await antwort.json();
            throw new Error(
                fehler.detail || "Status konnte nicht geändert werden."
            );
        }

        await ladeAlleProdukte();

    } catch (fehler) {
        console.error(fehler);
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



// ========================================
// NEUES PRODUKT SPEICHERN
// ========================================

const produktFormular = document.getElementById("produktFormular");
const formularMeldung = document.getElementById("formularMeldung");


produktFormular.addEventListener("submit", async function (event) {
    event.preventDefault();

    const speichernButton = produktFormular.querySelector(
        'button[type="submit"]'
    );

    const datei = document.getElementById("produktBild").files[0];

    const name = document.getElementById("produktName").value.trim();
    const kategorie = document.getElementById("produktKategorie").value;
    const beschreibung = document.getElementById("produktBeschreibung").value.trim();
    const preis = document.getElementById("produktPreis").value;
    const lagerbestand = document.getElementById("produktLagerbestand").value;
    const aktiv = document.getElementById("produktAktiv").checked;

    // Bild überprüfen
    if (datei) {
        const erlaubteTypen = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!erlaubteTypen.includes(datei.type)) {
            formularMeldung.textContent =
                "Bitte nur JPG-, PNG- oder WebP-Bilder auswählen.";
            formularMeldung.style.color = "red";
            return;
        }

        if (datei.size > 5 * 1024 * 1024) {
            formularMeldung.textContent =
                "Das Bild darf maximal 5 MB groß sein.";
            formularMeldung.style.color = "red";
            return;
        }
    }

    speichernButton.disabled = true;
    speichernButton.textContent = "Wird gespeichert...";

    formularMeldung.textContent = "Produkt wird gespeichert...";
    formularMeldung.style.color = "#68756d";

    try {
        // Vorhandenes Bild übernehmen
        let bildUrl = bearbeitetesProdukt
            ? bearbeitetesProdukt.bild_url
            : null;

        // 1. Neues Bild hochladen, falls ausgewählt
        if (datei) {
            const formData = new FormData();
            formData.append("datei", datei);

            const uploadAntwort = await fetch(`${API_URL}/upload`, {
                method: "POST",
                headers: adminHeader(),
                body: formData
            });

            if (!uploadAntwort.ok) {
                const fehler = await uploadAntwort.json();
                throw new Error(
                    fehler.detail || "Bild konnte nicht hochgeladen werden."
                );
            }

            const uploadDaten = await uploadAntwort.json();
            bildUrl = uploadDaten.bild_url;
        }

        // 2. Produktdaten vorbereiten
        const produktDaten = {
            name: name,
            kategorie: kategorie,
            beschreibung: beschreibung || null,
            preis: Number(preis),
            bild_url: bildUrl,
            aktiv: aktiv,
            lagerbestand: Number(lagerbestand)
        };

        // 3. Entscheiden: Neues Produkt oder Bearbeitung?
        const istBearbeitung = bearbeiteteProduktId !== null;

        const url = istBearbeitung
            ? `${API_URL}/produkte/${bearbeiteteProduktId}`
            : `${API_URL}/produkte`;

        const antwort = await fetch(url, {
            method: istBearbeitung ? "PUT" : "POST",
            headers: {
                ...adminHeader(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produktDaten)
        });

        if (!antwort.ok) {
            const fehler = await antwort.json();
            throw new Error(
                fehler.detail || "Produkt konnte nicht gespeichert werden."
            );
        }

        // 4. Bearbeitungsmodus zurücksetzen
        produktFormular.reset();

        bearbeiteteProduktId = null;
        bearbeitetesProdukt = null;

        formularMeldung.textContent = istBearbeitung
            ? "Produkt wurde erfolgreich aktualisiert!"
            : "Produkt wurde erfolgreich gespeichert!";

        formularMeldung.style.color = "green";

        await ladeAlleProdukte();

    } catch (fehler) {
        console.error("Fehler beim Speichern:", fehler);

        formularMeldung.textContent = fehler.message;
        formularMeldung.style.color = "red";

    } finally {
        speichernButton.disabled = false;
        speichernButton.textContent = "Produkt speichern";
    }
});



// Produkte beim Öffnen laden
ladeAlleProdukte();
