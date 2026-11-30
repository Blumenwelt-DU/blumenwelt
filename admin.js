
const API_URL = "https://casalivr.uber.space/blumenwelt-api";

const loginForm = document.getElementById("loginForm");
const meldung = document.getElementById("meldung");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    meldung.textContent = "Anmeldung wird geprüft...";
    meldung.style.color = "#68756d";

    try {
        const antwort = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                username: username,
                password: password
            })
        });

        const daten = await antwort.json();

        if (!antwort.ok) {
            throw new Error(
                daten.detail || "Benutzername oder Passwort falsch."
            );
        }

        // Kurzlebigen Zugangstoken für diese Sitzung speichern
        sessionStorage.setItem("bw_admin_token", daten.access_token);

        meldung.textContent = "Anmeldung erfolgreich!";
        meldung.style.color = "green";

        // Passwortfeld leeren
        document.getElementById("password").value = "";

        console.log("BLUMENWELT Admin erfolgreich angemeldet.");

        window.location.href = "admin-dashboard.html";

    } catch (fehler) {
        console.error("Login-Fehler:", fehler);

        meldung.textContent = fehler.message;
        meldung.style.color = "red";
    }
});
