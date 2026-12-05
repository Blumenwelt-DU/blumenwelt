
document.addEventListener("DOMContentLoaded", () => {
    const formular = document.getElementById("checkoutForm");
    if (!formular) return;

    const API_URL = "https://casalivr.uber.space/blumenwelt-api";

    const email = document.getElementById("email");
    const telefon = document.getElementById("telefon");
    const plz = document.getElementById("plz");
    const kundenname = document.getElementById("kundenname");
    const submitButton = document.getElementById("checkoutSubmit");

    // Telefonnummer prüfen
    function pruefeTelefon() {
        const ziffern = telefon.value.replace(/\D/g, "");

        telefon.setCustomValidity(
            ziffern.length < 7 || ziffern.length > 15
                ? "Bitte geben Sie eine gültige Telefonnummer mit 7 bis 15 Ziffern ein."
                : ""
        );
    }

    // E-Mail prüfen
    function pruefeEmail() {
        const muster = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

        email.setCustomValidity(
            !muster.test(email.value.trim())
                ? "Bitte geben Sie eine gültige E-Mail-Adresse ein."
                : ""
        );
    }

    // Postleitzahl prüfen
    function pruefePlz() {
        plz.setCustomValidity(
            !/^\d{5}$/.test(plz.value.trim())
                ? "Die Postleitzahl muss genau 5 Ziffern enthalten."
                : ""
        );
    }

    // Name prüfen
    function pruefeName() {
        kundenname.setCustomValidity(
            kundenname.value.trim().length < 3
                ? "Bitte geben Sie Ihren vollständigen Namen ein."
                : ""
        );
    }

    email.addEventListener("input", pruefeEmail);
    telefon.addEventListener("input", pruefeTelefon);
    plz.addEventListener("input", pruefePlz);
    kundenname.addEventListener("input", pruefeName);

    formular.addEventListener("submit", async (event) => {
        event.preventDefault();

        pruefeName();
        pruefeEmail();
        pruefeTelefon();
        pruefePlz();

        if (!formular.reportValidity()) return;

        const warenkorb = JSON.parse(
            localStorage.getItem("blumenwelt_warenkorb") || "[]"
        );

        if (!warenkorb.length) {
            alert("Ihr Warenkorb ist leer.");
            window.location.href = "warenkorb.html";
            return;
        }

        // Nur Produkt-ID und Menge an das Backend senden
        const positionen = warenkorb.map(artikel => ({
            produkt_id: Number(artikel.id),
            menge: Number(artikel.menge)
        }));

        const bestellung = {
            kundenname: kundenname.value.trim(),
            email: email.value.trim(),
            telefon: telefon.value.trim(),
            strasse: document.getElementById("strasse").value.trim(),
            plz: plz.value.trim(),
            stadt: document.getElementById("stadt").value.trim(),
            lieferhinweis: document.getElementById("lieferhinweis").value.trim() || null,
            positionen: positionen
        };

        submitButton.disabled = true;
        submitButton.textContent = "Bestellung wird übertragen...";

        try {
            const antwort = await fetch(`${API_URL}/bestellungen`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bestellung)
            });

            const daten = await antwort.json();

            if (!antwort.ok) {
                throw new Error(
                    daten.detail || "Die Bestellung konnte nicht angelegt werden."
                );
            }

            submitButton.textContent = "Bestellung angelegt – Zahlung noch offen";

            alert(
                `Die Bestellung wurde technisch angelegt.\n\n` +
                `Bestellnummer: ${daten.bestellnummer}\n` +
                `Betrag: ${Number(daten.gesamtbetrag).toFixed(2).replace(".", ",")} €\n\n` +
                `Achtung: Es wurde noch keine Zahlung durchgeführt.`
            );

        } catch (fehler) {
            console.error("Fehler beim Übertragen der Bestellung:", fehler);
            alert(fehler.message);

            submitButton.disabled = false;
            submitButton.textContent = "Weiter zu PayPal →";
        }
    });
});
