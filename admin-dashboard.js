const API_URL = "https://casalivr.uber.space/blumenwelt-api";

const token = sessionStorage.getItem("bw_admin_token");


// ID des Produkts, das gerade bearbeitet wird
let bearbeiteteProduktId = null;
let bearbeitetesProdukt = null;

// Produktdaten ins Formular laden
function bearbeiteProdukt(produkt) {

    bearbeiteteProduktId = produkt.id;
    bearbeitetesProdukt = produkt;

    document.getElementById("produktName").value = produkt.name;
    document.getElementById("produktKategorie").value = produkt.kategorie;
    document.getElementById("produktBeschreibung").value =
        produkt.beschreibung || "";
    document.getElementById("produktPreis").value = produkt.preis;
    document.getElementById("produktLagerbestand").value =
        produkt.lagerbestand;
    document.getElementById("produktAktiv").checked = produkt.aktiv;
    document.getElementById("produktBild").value = "";

    document.getElementById("formularMeldung").textContent =
        "Du bearbeitest jetzt: " + produkt.name;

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
function bildAdresse(bildUrl) {
    if (!bildUrl) return "";

    if (bildUrl.startsWith("http")) {
        return bildUrl;
    }

    if (bildUrl.startsWith("/blumenwelt-api/uploads/")) {
        return `https://casalivr.uber.space${bildUrl}`;
    }

    if (bildUrl.startsWith("/uploads/")) {
        return `https://casalivr.uber.space/blumenwelt-api${bildUrl}`;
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
        let bildUrl = bearbeitetesProdukt
            ? bearbeitetesProdukt.bild_url
            : null;

        // Neues Bild hochladen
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

        // Produktdaten vorbereiten
        const produktDaten = {
            name: name,
            kategorie: kategorie,
            beschreibung: beschreibung || null,
            preis: Number(preis),
            bild_url: bildUrl,
            aktiv: aktiv,
            lagerbestand: Number(lagerbestand)
        };

        // Neues Produkt oder Bearbeitung?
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

        // Bearbeitungsmodus zurücksetzen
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


async function aendereBestellstatus(bestellungId, neuerStatus) {

    try {
        const antwort = await fetch(
            `${API_URL}/admin/bestellungen/${bestellungId}/status`,
            {
                method: "PATCH",
                headers: {
                    ...adminHeader(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    bestellstatus: neuerStatus
                })
            }
        );

        const daten = await antwort.json();

        if (!antwort.ok) {
            throw new Error(daten.detail || "Status konnte nicht geändert werden.");
        }

        alert("Bestellstatus wurde erfolgreich gespeichert.");

        await ladeAlleBestellungen();

    } catch (fehler) {
        console.error("Fehler beim Ändern des Bestellstatus:", fehler);
        alert(fehler.message);
    }
}


// Produkte beim Öffnen laden
ladeAlleProdukte();


// ========================================
// BESTELLUNGEN LADEN
// ========================================

async function ladeAlleBestellungen() {

    const bestellListe = document.getElementById("bestellListe");
    const bestellMeldung = document.getElementById("bestellMeldung");

    try {

        bestellMeldung.textContent = "Bestellungen werden geladen...";

        const antwort = await fetch(`${API_URL}/admin/bestellungen`, {
            headers: adminHeader()
        });

        if (antwort.status === 401) {
            sessionStorage.removeItem("bw_admin_token");
            window.location.href = "admin.html";
            return;
        }

        if (!antwort.ok) {
            throw new Error("Bestellungen konnten nicht geladen werden.");
        }

        const alleBestellungen = await antwort.json();

        // Gewählten Filter auslesen
        const filterWert =
            document.getElementById("bestellFilter")?.value || "alle";

        // Bestellungen entsprechend filtern
        const gefilterteBestellungen = filterWert === "alle"
            ? alleBestellungen
            : alleBestellungen.filter(
                bestellung => bestellung.bestellstatus === filterWert
            );

        bestellListe.replaceChildren();

        if (alleBestellungen.length === 0) {
            bestellMeldung.textContent = "Noch keine Bestellungen vorhanden.";
            return;
        }

        if (gefilterteBestellungen.length === 0) {
            bestellMeldung.textContent =
                "Keine Bestellungen mit diesem Status gefunden.";
            return;
        }

        bestellMeldung.textContent =
            `${gefilterteBestellungen.length} von ${alleBestellungen.length} Bestellungen angezeigt.`;

        // Gefilterte Bestellungen anzeigen
        gefilterteBestellungen.forEach(bestellung => {

            const karte = document.createElement("article");
            karte.className = "bestellung";

            // Bestellkopf
            const kopf = document.createElement("div");
            kopf.className = "bestellung-kopf";

            const titel = document.createElement("h4");
            titel.textContent = `Bestellung ${bestellung.bestellnummer}`;

            const zahlung = document.createElement("span");
            zahlung.className = "bestellung-status";

            if (bestellung.zahlungsstatus === "bezahlt") {
                zahlung.classList.add("status-geliefert");
            } else {
                zahlung.classList.add("status-neu");
            }

            zahlung.textContent =
                `Zahlung: ${bestellung.zahlungsstatus}`;

            kopf.append(titel, zahlung);

            // Kundeninformationen
            const info = document.createElement("div");
            info.className = "bestellung-info";

            function erstelleInfo(label, wert) {
                const block = document.createElement("div");

                const ueberschrift = document.createElement("strong");
                ueberschrift.textContent = label;

                const text = document.createElement("p");
                text.textContent = wert || "Keine Angabe";

                block.append(ueberschrift, text);

                return block;
            }

            // Bestelldatum und Uhrzeit formatieren
            const zeitpunkt = bestellung.erstellt_am
                ? new Date(bestellung.erstellt_am)
                : null;

            const bestelldatumText =
                zeitpunkt && !Number.isNaN(zeitpunkt.getTime())
                    ? `${zeitpunkt.toLocaleDateString("de-DE")} – ${zeitpunkt.toLocaleTimeString("de-DE", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hourCycle: "h23"
                    })} Uhr`
                    : "Nicht verfügbar";

            // Kundeninformationen und Bestelldatum
            info.append(
                erstelleInfo("Bestellt am", bestelldatumText),
                erstelleInfo("Kunde", bestellung.kundenname),
                erstelleInfo(
                    "Lieferadresse",
                    `${bestellung.strasse}, ${bestellung.plz} ${bestellung.stadt}`
                )
            );

            // Anklickbare Kontaktdaten
            function erstelleKontaktInfo(label, wert, typ) {
                const block = document.createElement("div");

                const ueberschrift = document.createElement("strong");
                ueberschrift.textContent = label;

                const link = document.createElement("a");
                link.textContent = wert || "Keine Angabe";

                if (wert) {
                    if (typ === "email") {
                        link.href = `mailto:${wert}`;
                    } else {
                        link.href = `tel:${wert.replace(/[^\d+]/g, "")}`;
                    }
                }

                link.style.display = "block";
                link.style.marginTop = "5px";
                link.style.color = "#174b3b";
                link.style.textDecoration = "none";

                block.append(ueberschrift, link);

                return block;
            }

            info.append(
                erstelleKontaktInfo("E-Mail", bestellung.email, "email"),
                erstelleKontaktInfo("Telefon", bestellung.telefon, "telefon")
            );

            // Lieferhinweis anzeigen
            if (bestellung.lieferhinweis && bestellung.lieferhinweis.trim()) {
                info.append(
                    erstelleInfo("Lieferhinweis", bestellung.lieferhinweis)
                );
            }

            // Bestellte Produkte
            const positionen = document.createElement("div");
            positionen.className = "bestellung-positionen";

            const positionTitel = document.createElement("strong");
            positionTitel.textContent = "Bestellte Artikel";

            positionen.appendChild(positionTitel);

            bestellung.positionen.forEach(position => {

                const zeile = document.createElement("div");
                zeile.className = "bestellung-position";

                // Produktbild
                const bild = document.createElement("img");
                bild.src = bildAdresse(position.bild_url);
                bild.alt = position.produktname;
                bild.style.width = "65px";
                bild.style.height = "65px";
                bild.style.objectFit = "cover";
                bild.style.borderRadius = "7px";

                // Produktname und Menge
                const name = document.createElement("span");
                name.textContent =
                    `${position.menge} × ${position.produktname}`;

                // Preis
                const preis = document.createElement("strong");
                preis.textContent =
                    `${(Number(position.einzelpreis) * position.menge).toFixed(2).replace(".", ",")} €`;

                zeile.append(bild, name, preis);

                positionen.appendChild(zeile);
            });

            // Gesamtbetrag
            const gesamt = document.createElement("p");
            gesamt.innerHTML = "<strong>Gesamtbetrag: </strong>";

            const betrag = document.createElement("span");
            betrag.textContent =
                `${Number(bestellung.gesamtbetrag).toFixed(2).replace(".", ",")} €`;

            gesamt.appendChild(betrag);
            positionen.appendChild(gesamt);

            // Bestellstatus
            const steuerung = document.createElement("div");
            steuerung.className = "bestellung-steuerung";

            const statusLabel = document.createElement("strong");
            statusLabel.textContent = "Bestellstatus:";

            const statusAuswahl = document.createElement("select");

            const statusOptionen = [
                ["neu", "Neu"],
                ["in_bearbeitung", "In Bearbeitung"],
                ["geliefert", "Geliefert"],
                ["storniert", "Storniert"]
            ];

            statusOptionen.forEach(([wert, text]) => {
                const option = document.createElement("option");
                option.value = wert;
                option.textContent = text;
                statusAuswahl.appendChild(option);
            });

            statusAuswahl.value = bestellung.bestellstatus;

            const speichern = document.createElement("button");
            speichern.type = "button";
            speichern.textContent = "Status speichern";
            speichern.className = "button bestellung-aktion";

            speichern.addEventListener("click", () => {
                aendereBestellstatus(
                    bestellung.id,
                    statusAuswahl.value
                );
            });

            // NEU: Lieferschein drucken
            const lieferscheinButton = document.createElement("button");
            lieferscheinButton.type = "button";
            lieferscheinButton.textContent = "Lieferschein drucken";
            lieferscheinButton.className = "button bestellung-aktion";

            lieferscheinButton.addEventListener("click", () => {
                druckeLieferschein(bestellung);
            });

            // Löschbutton
            const loeschen = document.createElement("button");
            loeschen.type = "button";
            loeschen.textContent = "Bestellung löschen";
            loeschen.className = "button bestellung-aktion";

            loeschen.addEventListener("click", () => {
                bestellungLoeschen(
                    bestellung.id,
                    bestellung.bestellnummer
                );
            });

            steuerung.append(
                statusLabel,
                statusAuswahl,
                speichern,
                lieferscheinButton,
                loeschen
            );

            // Alles zusammensetzen
            karte.append(kopf, info, positionen, steuerung);

            bestellListe.appendChild(karte);
        });

    } catch (fehler) {

        console.error("Fehler beim Laden der Bestellungen:", fehler);

        bestellMeldung.textContent = fehler.message;
    }
}


// ========================================
// LIEFERSCHEIN DRUCKEN
// ========================================

function druckeLieferschein(bestellung) {

    // Datum formatieren
    const zeitpunkt = bestellung.erstellt_am
        ? new Date(bestellung.erstellt_am)
        : null;

    const bestelldatum = zeitpunkt && !Number.isNaN(zeitpunkt.getTime())
        ? zeitpunkt.toLocaleDateString("de-DE")
        : "Nicht verfügbar";

    // Geldbeträge einheitlich formatieren
    function euroBetrag(wert) {
        return Number(wert || 0).toLocaleString("de-DE", {
            style: "currency",
            currency: "EUR"
        });
    }

    // HTML-sichere Ausgabe von Kundendaten und Produktnamen
    function sichererText(wert) {
        return String(wert ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    const positionen = Array.isArray(bestellung.positionen)
        ? bestellung.positionen
        : [];

    const produktZeilen = positionen.map(position => {
        const menge = Number(position.menge || 0);
        const einzelpreis = Number(position.einzelpreis || 0);
        const summe = menge * einzelpreis;

        return `
            <tr>
                <td>${sichererText(position.produktname || "Artikel")}</td>
                <td class="zahl">${menge}</td>
                <td class="betrag">${euroBetrag(einzelpreis)}</td>
                <td class="betrag">${euroBetrag(summe)}</td>
            </tr>
        `;
    }).join("");

    const adresse = [
        bestellung.strasse,
        [bestellung.plz, bestellung.stadt].filter(Boolean).join(" ")
    ].filter(Boolean).join("<br>");

    const druckFenster = window.open("", "_blank", "width=900,height=700");

    if (!druckFenster) {
        alert("Das Druckfenster wurde blockiert. Bitte erlaube Pop-ups für diese Website.");
        return;
    }

    druckFenster.document.open();

    druckFenster.document.write(`
        <!DOCTYPE html>
        <html lang="de">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <title>Lieferschein ${sichererText(bestellung.bestellnummer)}</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 30px;
                    font-family: Arial, Helvetica, sans-serif;
                    color: #26352e;
                    background: #fff;
                    font-size: 12px;
                }

                .blatt {
                    width: 100%;
                    max-width: 760px;
                    margin: 0 auto;
                }

                .kopf {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    padding-bottom: 22px;
                    border-bottom: 3px solid #174b3b;
                }

                .logo {
                    color: #092d24;
                    font-size: 23px;
                    font-weight: bold;
                    letter-spacing: 1.5px;
                }

                .logo span {
                    color: #b58b3b;
                }

                .untertitel {
                    margin-top: 5px;
                    color: #68756d;
                    font-size: 11px;
                }

                .dokument-titel {
                    margin: 28px 0 20px;
                    color: #092d24;
                    font-size: 25px;
                    letter-spacing: 1px;
                }

                .daten {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 25px;
                    margin: 20px 0 28px;
                }

                .feld-titel {
                    margin-bottom: 8px;
                    color: #68756d;
                    font-size: 10px;
                    font-weight: bold;
                    text-transform: uppercase;
                    letter-spacing: .7px;
                }

                .adresse {
                    font-size: 13px;
                    line-height: 1.7;
                }

                .meta p {
                    margin: 5px 0;
                    line-height: 1.5;
                }

                table {
                    width: 100%;
                    margin-top: 12px;
                    border-collapse: collapse;
                }

                th {
                    padding: 11px 9px;
                    background: #092d24;
                    color: #fff;
                    text-align: left;
                    font-size: 11px;
                }

                td {
                    padding: 12px 9px;
                    border-bottom: 1px solid #e3e8e4;
                    vertical-align: top;
                }

                .zahl {
                    text-align: center;
                }

                .betrag {
                    text-align: right;
                    white-space: nowrap;
                }

                .gesamt {
                    display: flex;
                    justify-content: flex-end;
                    gap: 25px;
                    margin-top: 18px;
                    padding: 14px 9px;
                    border-top: 2px solid #174b3b;
                    color: #092d24;
                    font-size: 16px;
                    font-weight: bold;
                }

                .hinweis {
                    margin-top: 28px;
                    padding: 13px;
                    background: #f8f5ed;
                    border-left: 3px solid #d7b86b;
                    line-height: 1.6;
                }

                .fuss {
                    margin-top: 55px;
                    padding-top: 12px;
                    border-top: 1px solid #dfe5e0;
                    color: #68756d;
                    font-size: 10px;
                    text-align: center;
                }

                .druckaktionen {
                    margin: 0 auto 20px;
                    max-width: 760px;
                    text-align: right;
                }

                .druckaktionen button {
                    padding: 10px 18px;
                    border: 0;
                    border-radius: 5px;
                    background: #174b3b;
                    color: #fff;
                    cursor: pointer;
                }

                @page {
                    size: A4;
                    margin: 18mm;
                }

                @media print {
                    body {
                        padding: 0;
                    }

                    .druckaktionen {
                        display: none;
                    }

                    .blatt {
                        max-width: none;
                    }
                }

                @media (max-width: 600px) {
                    body {
                        padding: 15px;
                    }

                    .daten {
                        grid-template-columns: 1fr;
                    }
                }
            </style>
        </head>

        <body>

            <div class="druckaktionen">
                <button onclick="window.print()">
                    Drucken / Als PDF speichern
                </button>
            </div>

            <main class="blatt">

                <header class="kopf">

                    <div>
                        <div class="logo">
                            ROSEN <span>&amp; BLÄTTER</span>
                        </div>

                        <div class="untertitel">
                            Blumen · Pflanzen · Geschenkideen
                        </div>
                    </div>

                    <div class="meta">

                        <p>
                            <strong>Bestellnummer:</strong><br>
                            ${sichererText(bestellung.bestellnummer || "")}
                        </p>

                        <p>
                            <strong>Bestelldatum:</strong><br>
                            ${sichererText(bestelldatum)}
                        </p>

                    </div>

                </header>

                <h1 class="dokument-titel">
                    LIEFERSCHEIN
                </h1>

                <section class="daten">

                    <div>

                        <div class="feld-titel">
                            Lieferung an
                        </div>

                        <div class="adresse">

                            <strong>
                                ${sichererText(bestellung.kundenname || "")}
                            </strong>

                            <br>

                            ${adresse || "Keine Lieferadresse angegeben"}

                        </div>

                    </div>

                    <div class="meta">

                        <div class="feld-titel">
                            Kontaktdaten
                        </div>

                        <p>
                            <strong>Telefon:</strong><br>
                            ${sichererText(bestellung.telefon || "Keine Angabe")}
                        </p>

                        <p>
                            <strong>E-Mail:</strong><br>
                            ${sichererText(bestellung.email || "Keine Angabe")}
                        </p>

                    </div>

                </section>

                <div class="feld-titel">
                    Gelieferte Artikel
                </div>

                <table>

                    <thead>
                        <tr>
                            <th>Artikel</th>
                            <th class="zahl">Menge</th>
                            <th class="betrag">Einzelpreis</th>
                            <th class="betrag">Gesamt</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${produktZeilen || '<tr><td colspan="4">Keine Artikel vorhanden</td></tr>'}
                    </tbody>

                </table>

                <div class="gesamt">

                    <span>Gesamtbetrag</span>

                    <span>
                        ${euroBetrag(bestellung.gesamtbetrag)}
                    </span>

                </div>

                ${bestellung.lieferhinweis && String(bestellung.lieferhinweis).trim()
                    ? `<div class="hinweis"><strong>Lieferhinweis:</strong><br>${sichererText(bestellung.lieferhinweis)}</div>`
                    : ""}

                <div class="fuss">
                    ROSEN &amp; BLÄTTER · Vielen Dank für Ihre Bestellung!
                </div>

            </main>

            <script>
                window.onload = function () {
                    // Druckdialog wird bewusst erst per Klick geöffnet.
                };
            <\/script>

        </body>
        </html>
    `);

    druckFenster.document.close();
}


// ========================================
// FILTER FÜR BESTELLUNGEN
// ========================================

const bestellFilter = document.getElementById("bestellFilter");

if (bestellFilter) {
    bestellFilter.addEventListener("change", ladeAlleBestellungen);
}


// Produkte und Bestellungen beim Öffnen laden
ladeAlleProdukte();
ladeAlleBestellungen();


// ========================================
// BESTELLUNG LÖSCHEN
// ========================================

async function bestellungLoeschen(bestellungId, bestellnummer) {

    const bestaetigung = confirm(
        `Möchtest du die Bestellung ${bestellnummer} wirklich löschen?`
    );

    if (!bestaetigung) {
        return;
    }

    try {

        const antwort = await fetch(
            `${API_URL}/admin/bestellungen/${bestellungId}`,
            {
                method: "DELETE",
                headers: adminHeader()
            }
        );

        if (antwort.status === 401) {
            sessionStorage.removeItem("bw_admin_token");
            window.location.href = "admin.html";
            return;
        }

        const daten = await antwort.json();

        if (!antwort.ok) {
            throw new Error(
                daten.detail || "Bestellung konnte nicht gelöscht werden."
            );
        }

        alert("Bestellung wurde erfolgreich gelöscht.");

        await ladeAlleBestellungen();

    } catch (fehler) {

        console.error("Fehler beim Löschen:", fehler);
        alert(fehler.message);

    }
}