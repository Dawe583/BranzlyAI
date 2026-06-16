# BRANZLY — AI Intelligence Web Experience

Profesionální webová prezentace pro AI agenturu **Branzly** sídlící v Plzni. Web je navržen jako imerzivní, moderní single-page aplikace s pokročilými WebGL efekty, plynulou navigací a temným minimalistickým designem (cyberpunk/futuristická estetika).

## 🚀 Technologie & Knihovny

Web staví na moderních frontendových technologiích pro zajištění maximálního vizuálního zážitku:

* **HTML5 & CSS3** – Sémantická struktura a plně responzivní CSS design systém využívající proměnné (`:root`), plynulé animace a flexibilní layouty.
* **Three.js** – Implementace 3D WebGL obsahu (vlastní icosahedron mesh, částicové systémy/particles a dynamické osvětlení).
* **GLSL Shaders** – Vlastní shadery pro vertex a fragment operace zajišťující plynulé deformace a šumové efekty (Noise Displacement).
* **Post-processing** – Využití `EffectComposer`, `UnrealBloomPass` a custom shader pasů pro filmový záblesk (bloom) a šumový overlay.
* **GSAP (GreenSock Animation Platform)** – Kompletní správa animací, plynulý scroll-snap (scroll-jacking) systém a synchronizované textové přechody mezi sekcemi.

## ✨ Klíčové Funkce

1.  **WebGL Pozadí:** Interaktivní 3D objekt reagující na pohyb myši a plynule měnící svůj tvar i chování podle toho, ve které sekci webu se uživatel nachází.
2.  **Custom Scroll-Snap:** Vlastní mechanika procházení sekcí pomocí kolečka myši/gest, která zajišťuje, že uživatel vždy vidí perfektně vycentrovaný obsah s filmovými textovými animacemi.
3.  **Custom Kurzör:** Interaktivní prstenec a tečka kopírující pohyb myši s plynulým dojezdem (lerp).
4.  **Asynchronní Kontaktní Formulář:** Uživatelské rozhraní obsahuje validaci a plynulou vizuální odezvu po odeslání zprávy.
5.  **Loader:** Minimalistický indikátor načítání v procentech zajišťující plynulý přechod do samotného zážitku po načtení WebGL assetů.

## 📁 Struktura Projektu

* `index.html` – Hlavní vstupní bod webu obsahující strukturu sekcí (Úvod, Služby, O nás, Ceník, Kontakt) a UI prvky.
* `style.css` – Kompletní design systém, definice barevné palety, typografie (DM Sans, Space Mono) a klíčových snímků animací.
* `main.js` – Hlavní aplikační logika obsahující celou Three.js scénu, post-processing, GSAP timeline a logiku přepínání stránek.

## 🛠️ Lokální Spuštění a Vývoj

Vzhledem k tomu, že projekt využívá JavaScript moduly (`import * as THREE from 'three'`) a WebGL, **nelze soubor `index.html` otevřít pouhým poklikáním v prohlížeči** (narazili byste na CORS restrikce). Je nutné použít lokální webový server.

### Doporučený postup s Vite (moderní a rychlý):

1.  Ujistěte se, že máte nainstalované [Node.js](https://nodejs.org/).
2.  V adresáři projektu inicializujte Node a nainstalujte potřebné závislosti (pokud používáte bundler):
    ```bash
    npm install three gsap
    ```
3.  Pro rychlé spuštění bez složité konfigurace doporučujeme použít vývojový server **Vite**:
    ```bash
    npm create vite@latest . -- --template vanilla
    # Následně nakopírujte soubory index.html, main.js a style.css do vytvořené struktury
    npm install
    npm run dev
    ```

### Alternativa: Live Server v IntelliJ IDEA
Pokud používáte **IntelliJ IDEA**, stačí kliknout pravým tlačítkem na `index.html` a vybrat **Open in Browser** (případně využít vestavěný web server, který IntelliJ automaticky spustí na portu např. `http://localhost:63342/`).

## 🌐 Nasazení na GitHub Pages

Pokud budete projekt hostovat na GitHub Pages:
1. Ujistěte se, že cesty k importům v `main.js` správně linkují knihovny (při použití Vite se o to postará příkaz `npm run build`, který vygeneruje produkční složku `dist`).
2. Složku `dist` následně můžete snadno nahrát na GitHub Pages nebo Vercel/Netlify.
