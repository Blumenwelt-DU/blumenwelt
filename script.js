
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const backToTop = document.getElementById("backToTop");
const languageToggle = document.getElementById("languageToggle");

// ========================================
// SPRACHEN: DEUTSCH UND TÜRKISCH
// ========================================

const translations = {
  de: {
    ".brand-sub": "Geschenke <b>♥</b> Blumen <b>♥</b> Freude",
    ".main-nav a[href='#top']": "Startseite",
    ".main-nav a[href='#sortiment']": "Unser Sortiment",
    ".main-nav a[href='#anlaesse']": "Für jeden Anlass",
    ".main-nav a[href='#ueber-uns']": "Über uns",
    ".main-nav a[href='#kontakt']": "Kontakt",

    ".hero-content .eyebrow": "Ein bisschen Freude für jeden Tag",
    ".hero-content h1": "Blumen sagen<br><em>mehr als Worte.</em>",
    ".hero-content p": "Entdecken Sie die Welt der Blumen und liebevollen Geschenkideen.",
    ".hero-content .button": "Unser Sortiment entdecken <span>→</span>",

    ".welcome .section-kicker": "Schön, dass Sie da sind",
    ".welcome h2": "Willkommen in der <span>BLUMENWELT</span>",
    ".welcome-copy": "Ob als kleine Aufmerksamkeit, liebevolles Geschenk oder blumige Überraschung – Blumen bringen Freude in unser Leben. Schauen Sie bei uns vorbei und lassen Sie sich inspirieren.",

    ".products .section-kicker": "Mit Liebe ausgewählt",
    ".products h2": "Unser <span>Sortiment</span>",
    ".product-card:nth-child(1) h3": "Blumensträuße",
    ".product-card:nth-child(1) p": "Blumige Freude für jeden Tag.",
    ".product-card:nth-child(2) h3": "Blumen & Pflanzen",
    ".product-card:nth-child(2) p": "Frische Farben für Ihr Zuhause.",
    ".product-card:nth-child(3) h3": "Geschenkideen",
    ".product-card:nth-child(3) p": "Kleine Aufmerksamkeiten mit Herz.",
    ".small-note": "Unser Angebot kann je nach Saison und Verfügbarkeit variieren.",

    ".occasion .section-kicker": "Blumen, die Gefühle zeigen",
    ".occasion h2": "Für jeden Anlass<br><em>das Richtige.</em>",
    ".occasion-text p": "Ein Geburtstag, ein Dankeschön oder einfach ein lieber Gruß: Mit Blumen verschenken Sie Freude und sagen oft mehr als tausend Worte.",
    ".occasion .text-link": "Besuchen Sie uns <span>→</span>",

    ".about .section-kicker": "Ein Ort voller Blüten",
    ".about h2": "Blumen. Geschenke. <span>Freude.</span>",
    ".about > p": "Wir freuen uns darauf, Sie in unserem Geschäft begrüßen zu dürfen. Kommen Sie vorbei, entdecken Sie unser Sortiment und finden Sie etwas Schönes für sich oder Ihre Liebsten.",
    ".about-stamp": "Mit Liebe<br><b>♥</b><br>für Sie",

    ".contact .section-kicker": "Wir freuen uns auf Ihren Besuch",
    ".contact-intro h2": "Besuchen Sie<br><em>uns!</em>",
    ".contact-intro p": "Schauen Sie in unserem Geschäft vorbei. Wir freuen uns auf Sie!",
    ".contact-item:nth-child(1) h3": "Unsere Adresse",
    ".contact-item:nth-child(1) p": "BLUMENWELT<br>Dahlstraße 102<br>47169 Duisburg",
    ".contact-item:nth-child(2) h3": "Öffnungszeiten",
    ".contact-item:nth-child(2) p": "Unsere aktuellen Öffnungszeiten<br>erfahren Sie direkt im Geschäft.",
    ".map-button": "Route zu uns planen <span>↗</span>",

    ".footer > p:nth-of-type(1)": "Geschenke ♥ Blumen ♥ Freude",
    ".footer-bottom span:first-child": "© <span id='year'>" + new Date().getFullYear() + "</span> BLUMENWELT. Alle Rechte vorbehalten.",
    ".footer-bottom span:last-child": "Mit Liebe gestaltet.",
    ".legal-hint": "Hinweis: Impressum und Datenschutzerklärung müssen vor Veröffentlichung ergänzt werden."
  },

  tr: {
    ".brand-sub": "Hediyeler <b>♥</b> Çiçekler <b>♥</b> Mutluluk",
    ".main-nav a[href='#top']": "Ana Sayfa",
    ".main-nav a[href='#sortiment']": "Ürünlerimiz",
    ".main-nav a[href='#anlaesse']": "Her Duruma Uygun",
    ".main-nav a[href='#ueber-uns']": "Hakkımızda",
    ".main-nav a[href='#kontakt']": "İletişim",

    ".hero-content .eyebrow": "Her güne biraz mutluluk",
    ".hero-content h1": "Çiçekler<br><em>kelimelerden fazlasını anlatır.</em>",
    ".hero-content p": "Çiçeklerin ve sevgiyle hazırlanmış hediye fikirlerinin dünyasını keşfedin.",
    ".hero-content .button": "Ürünlerimizi keşfedin <span>→</span>",

    ".welcome .section-kicker": "İyi ki geldiniz",
    ".welcome h2": "<span>BLUMENWELT</span>'e hoş geldiniz",
    ".welcome-copy": "İster küçük bir jest, ister sevgi dolu bir hediye ya da çiçeklerle güzel bir sürpriz olsun – çiçekler hayatımıza mutluluk katar. Bizi ziyaret edin ve ilham alın.",

    ".products .section-kicker": "Sevgiyle seçildi",
    ".products h2": "<span>Ürünlerimiz</span>",
    ".product-card:nth-child(1) h3": "Çiçek Buketleri",
    ".product-card:nth-child(1) p": "Her gün için çiçeklerle mutluluk.",
    ".product-card:nth-child(2) h3": "Çiçekler ve Bitkiler",
    ".product-card:nth-child(2) p": "Eviniz için taze renkler.",
    ".product-card:nth-child(3) h3": "Hediye Fikirleri",
    ".product-card:nth-child(3) p": "Kalpten gelen küçük sürprizler.",
    ".small-note": "Ürünlerimiz mevsime ve stok durumuna göre değişiklik gösterebilir.",

    ".occasion .section-kicker": "Duyguları anlatan çiçekler",
    ".occasion h2": "Her özel gün için<br><em>doğru seçim.</em>",
    ".occasion-text p": "Bir doğum günü, teşekkür etmek ya da sadece sevgi dolu bir selam: Çiçeklerle mutluluk hediye eder, çoğu zaman binlerce kelimeden fazlasını anlatırsınız.",
    ".occasion .text-link": "Bizi ziyaret edin <span>→</span>",

    ".about .section-kicker": "Çiçeklerle dolu bir yer",
    ".about h2": "Çiçekler. Hediyeler. <span>Mutluluk.</span>",
    ".about > p": "Sizi mağazamızda ağırlamaktan mutluluk duyarız. Bizi ziyaret edin, ürünlerimizi keşfedin ve kendiniz ya da sevdikleriniz için güzel bir şey bulun.",
    ".about-stamp": "Sevgiyle<br><b>♥</b><br>sizin için",

    ".contact .section-kicker": "Ziyaretinizi bekliyoruz",
    ".contact-intro h2": "Bizi<br><em>ziyaret edin!</em>",
    ".contact-intro p": "Mağazamıza uğrayın. Sizi görmekten mutluluk duyarız!",
    ".contact-item:nth-child(1) h3": "Adresimiz",
    ".contact-item:nth-child(1) p": "BLUMENWELT<br>Dahlstraße 102<br>47169 Duisburg",
    ".contact-item:nth-child(2) h3": "Çalışma Saatleri",
    ".contact-item:nth-child(2) p": "Güncel çalışma saatlerimizi<br>doğrudan mağazamızdan öğrenebilirsiniz.",
    ".map-button": "Yol tarifi alın <span>↗</span>",

    ".footer > p:nth-of-type(1)": "Hediyeler ♥ Çiçekler ♥ Mutluluk",
    ".footer-bottom span:first-child": "© <span id='year'>" + new Date().getFullYear() + "</span> BLUMENWELT. Tüm hakları saklıdır.",
    ".footer-bottom span:last-child": "Sevgiyle tasarlandı.",
    ".legal-hint": "Bilgi: Yasal bildirim ve gizlilik politikası yayınlanmadan önce eklenmelidir."
  }
};

function setLanguage(language) {
  const texts = translations[language];

  Object.entries(texts).forEach(([selector, translation]) => {
    const element = document.querySelector(selector);

    if (element) {
      element.innerHTML = translation;
    }
  });


  // Produktkatalog Deutsch / Türkisch
  document.querySelectorAll("[data-de][data-tr]").forEach((element) => {
    element.textContent = element.getAttribute(
      language === "tr" ? "data-tr" : "data-de"
    );
  });


  // Seitensprache einstellen
  document.documentElement.lang = language;

  // Seitentitel ändern
  document.title = language === "tr"
    ? "BLUMENWELT Duisburg – Hediyeler ♥ Çiçekler ♥ Mutluluk"
    : "BLUMENWELT Duisburg – Geschenke ♥ Blumen ♥ Freude";

  // Sprachbutton zeigt die jeweils andere Sprache an
  languageToggle.innerHTML = language === "de"
    ? "🇹🇷 Türkçe"
    : "🇩🇪 Deutsch";

  languageToggle.setAttribute(
    "aria-label",
    language === "de" ? "Türkçe'ye geç" : "Almanca'ya geç"
  );

  // Sprache für den nächsten Besuch speichern
  localStorage.setItem("blumenwelt-language", language);
}

// Sprachumschalter
languageToggle.addEventListener("click", () => {
  const currentLanguage = document.documentElement.lang;
  const newLanguage = currentLanguage === "de" ? "tr" : "de";

  setLanguage(newLanguage);

  // Mobiles Menü nach dem Sprachwechsel schließen
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Menü öffnen");
});

// Gespeicherte Sprache beim Laden wiederherstellen
const savedLanguage = localStorage.getItem("blumenwelt-language");

if (savedLanguage === "tr") {
  setLanguage("tr");
} else {
  setLanguage("de");
}

// ========================================
// MOBILES MENÜ
// ========================================

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Menü schließen" : "Menü öffnen");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menü öffnen");
  });
});

// ========================================
// NACH-OBEN-BUTTON
// ========================================

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ========================================
// AKTUELLES JAHR
// ========================================

document.getElementById("year").textContent = new Date().getFullYear();
