// ============================================================
// server.js — Point d'entrée principal de l'application
// ============================================================

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// ------------------------------------------------------------
// 1. CONFIGURATION DU MOTEUR DE TEMPLATE EJS
// ------------------------------------------------------------
// EJS permet d'injecter des variables dans le HTML
// et de réutiliser des "partials" (ex: la navbar)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ------------------------------------------------------------
// 2. DOSSIER STATIQUE (CSS, images, etc.)
// ------------------------------------------------------------
// Express sert automatiquement les fichiers du dossier "public"
app.use(express.static(path.join(__dirname, "public")));

// ------------------------------------------------------------
// 3. MIDDLEWARE PERSONNALISÉ — VÉRIFICATION HORAIRE
// ------------------------------------------------------------
// Ce middleware s'exécute AVANT chaque route.
// Il bloque l'accès en dehors des horaires d'ouverture.

function checkBusinessHours(req, res, next) {
  const now = new Date();

  // getDay() : 0 = dimanche, 1 = lundi, ..., 6 = samedi
  const day = now.getDay();
  const hour = now.getHours();

  // Lundi (1) à Vendredi (5) inclus
  const isWeekday = day >= 1 && day <= 5;

  // Entre 9h00 et 16h59 (soit avant 17h)
  const isOpenHour = hour >= 9 && hour < 17;

  if (isWeekday && isOpenHour) {
    // ✅ On est dans les horaires → on laisse passer la requête
    next();
  } else {
    // ❌ Hors horaires → on affiche la page "site fermé"
    const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    res.status(503).render("closed", {
      currentDay: days[day],
      currentTime: now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    });
  }
}

// On applique le middleware à TOUTES les routes
app.use(checkBusinessHours);

// ------------------------------------------------------------
// 4. ROUTES
// ------------------------------------------------------------

// Page d'accueil
app.get("/", (req, res) => {
  res.render("index", {
    title: "Accueil",
    activePage: "home",
  });
});

// Page "Nos services"
app.get("/services", (req, res) => {
  res.render("services", {
    title: "Nos Services",
    activePage: "services",
  });
});

// Page "Nous contacter"
app.get("/contact", (req, res) => {
  res.render("contact", {
    title: "Nous Contacter",
    activePage: "contact",
  });
});

// ------------------------------------------------------------
// 5. DÉMARRAGE DU SERVEUR
// ------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📅 Accès autorisé : Lundi–Vendredi, 9h–17h`);
});
