
const API_URL = "https://casalivr.uber.space/blumenwelt-api";

document.addEventListener("DOMContentLoaded", ladeProdukte);

async function ladeProdukte() {
    const grid = document.getElementById("produktGrid");
    const status = document.getElementById("produktStatus");

    if (!grid) return;

    const kategorie = grid.dataset.kategorie;

    try {
        const antwort = await fetch(`${API_URL}/produkte`);

        if (!antwort.ok) {
            throw new Error("Produkte konnten nicht geladen werden.");
        }

        const produkte = await antwort.json();

        const gefilterteProdukte = produkte.filter(
            produkt => produkt.kategorie === kategorie && produkt.aktiv
        );

        grid.replaceChildren();

        if (gefilterteProdukte.length === 0) {
            status.textContent = "Aktuell sind keine Produkte verfügbar.";
            return;
        }

        gefilterteProdukte.forEach(produkt => {
            const artikel = document.createElement("article");
            artikel.className = "catalog-item";

            const bild = document.createElement("img");
            
            if (produkt.bild_url) {
                const bildPfad = produkt.bild_url;

                if (bildPfad.startsWith("http")) {
                    bild.src = bildPfad;
                } else if (bildPfad.startsWith("/blumenwelt-api/")) {
                    bild.src = `${new URL(API_URL).origin}${bildPfad}`;
                } else {
                    bild.src = `${API_URL}${bildPfad.startsWith("/") ? "" : "/"}${bildPfad}`;
                }
            } else {
                bild.src = "";
            }
            
            bild.alt = produkt.name;
            bild.loading = "lazy";

            if (!produkt.bild_url) {
                bild.alt = "Kein Produktbild vorhanden";
            }

            const info = document.createElement("div");
            info.className = "catalog-info";

            const titel = document.createElement("h4");
            titel.textContent = produkt.name;

            const beschreibung = document.createElement("p");
            beschreibung.textContent = produkt.beschreibung || "";

            const preis = document.createElement("strong");
            preis.textContent = Number(produkt.preis).toLocaleString(
                "de-DE",
                {
                    style: "currency",
                    currency: "EUR"
                }
            );

            // Lagerbestand prüfen
            const warenkorbButton = document.createElement("button");
            warenkorbButton.className = "add-to-cart";

            if (produkt.lagerbestand > 0) {
                warenkorbButton.textContent = "In den Warenkorb";
                warenkorbButton.type = "button";

                warenkorbButton.addEventListener("click", () => {
                    produktHinzufuegen(produkt);
                });

            } else {
                warenkorbButton.textContent = "Ausverkauft";
                warenkorbButton.disabled = true;
                warenkorbButton.classList.add("ausverkauft");
            }

            info.append(titel, beschreibung, preis, warenkorbButton);
            artikel.append(bild, info);
            grid.appendChild(artikel);
        });

        status.textContent = "";

    } catch (fehler) {
        console.error("Fehler beim Laden der Produkte:", fehler);
        status.textContent = "Produkte konnten momentan nicht geladen werden.";
    }
}