/**
 * CV — SERIGNE MOURTADA NDIAYE
 * Fichier : JS/cv.js
 * Auteur  : Serigne Mourtada Ndiaye
 * Module  : Développement Web — Licence 2 Informatique
 * ============================================================
 * TABLE DES MATIÈRES :
 *   1.  Mode sombre / clair  (localStorage)
 *   2.  Menu hamburger mobile
 *   3.  Smooth scroll
 *   4.  Scroll Spy (lien actif)
 *   5.  Bouton retour en haut
 *   6.  Animation barres de compétences (IntersectionObserver)
 *   7.  Révélation éléments au scroll
 *   8.  Formulaire de contact — validation côté client
 *   9.  Effet typing (header)
 *  10.  Compteurs animés
 *  11.  Tilt 3D sur les cards
 *  12.  Easter Egg Konami Code
 *  13.  Toast notification
 *  14.  Animation d'entrée de page
 *  15.  Curseur personnalisé (desktop)
 *  16.  Console signature
 * ============================================================
 */

'use strict';

/* ---- Sélecteurs courts ---- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

/* ============================================================
   1. MODE SOMBRE / CLAIR  —  sauvegarde dans localStorage
   ============================================================
   Le professeur exige :
   - Un bouton pour basculer entre thème clair et sombre
   - Le choix doit être mémorisé via localStorage
   ============================================================ */

/* Bouton thème injecté dynamiquement dans le <body> */
const themeBtn = document.createElement('button');
themeBtn.id = 'btn-theme';
themeBtn.setAttribute('aria-label', 'Basculer le thème');
themeBtn.innerHTML = '<i class="fas fa-moon" id="theme-icon"></i>';
document.body.appendChild(themeBtn);

/**
 * Applique le thème reçu en paramètre ('dark' ou 'light')
 * et met à jour l'icône du bouton.
 * @param {string} theme - 'dark' ou 'light'
 */
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark');
    $('#theme-icon').className = 'fas fa-sun';
  } else {
    document.body.classList.remove('dark');
    $('#theme-icon').className = 'fas fa-moon';
  }
}

/* Charge le thème sauvegardé, ou 'light' par défaut */
const savedTheme = localStorage.getItem('cv-theme') || 'light';
applyTheme(savedTheme);

/* Bascule au clic et sauvegarde dans localStorage */
themeBtn.addEventListener('click', () => {
  const isDark  = document.body.classList.contains('dark');
  const newTheme = isDark ? 'light' : 'dark';
  applyTheme(newTheme);
  localStorage.setItem('cv-theme', newTheme);
});

/* ============================================================
   2. MENU HAMBURGER  —  navigation mobile
   ============================================================
   Requis : le menu se replie sur mobile, aria-expanded géré
   ============================================================ */

const hamburger = $('#hamburger');
const navMenu   = $('#nav-menu');

/**
 * Ouvre ou ferme le menu mobile.
 * Gère aria-expanded pour l'accessibilité.
 */
function toggleMenu() {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', String(isOpen));
  /* Empêche le scroll de la page quand le menu est ouvert */
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

if (hamburger) {
  hamburger.addEventListener('click', toggleMenu);
}

/* Ferme le menu quand on clique sur un lien */
$$('#nav-menu a').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* Ferme le menu si l'écran repasse en desktop */
window.addEventListener('resize', () => {
  if (window.innerWidth > 768 && navMenu.classList.contains('open')) {
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ============================================================
   3. SMOOTH SCROLL  —  défilement fluide par ancres
   ============================================================
   Requis : le défilement vers les sections doit être fluide
   ============================================================ */

/**
 * Intercepte tous les liens d'ancre (#...) et effectue
 * un défilement fluide vers la section cible,
 * en tenant compte de la hauteur de la navbar.
 */
$$('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = $(targetId);
    if (!target) return;
    e.preventDefault();
    const navbar  = $('#navbar');
    const navH    = navbar ? navbar.offsetHeight : 0;
    const topPos  = target.getBoundingClientRect().top + window.scrollY - navH - 10;
    window.scrollTo({ top: topPos, behavior: 'smooth' });
  });
});

/* ============================================================
   4. SCROLL SPY  —  lien actif selon la section visible
   ============================================================ */

const navLinks   = $$('#nav-menu a');
const allSections = $$('section[id], header[id]');
const navbar      = $('#navbar');

/**
 * Met à jour la classe "active-link" sur le lien correspondant
 * à la section actuellement visible lors du défilement.
 * Ajoute aussi une ombre sur la navbar après scroll.
 */
function updateSpy() {
  /* Ombre navbar au scroll */
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);

  let current = '';
  allSections.forEach((sec) => {
    if (sec.getBoundingClientRect().top <= window.innerHeight * 0.45) {
      current = sec.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute('href').replace('#', '');
    link.classList.toggle('active-link', href === current);
  });
}

window.addEventListener('scroll', updateSpy, { passive: true });
updateSpy();

/* ============================================================
   5. BOUTON RETOUR EN HAUT
   ============================================================
   Requis : apparaît lors du défilement, remonte en haut
   ============================================================ */

const backBtn = $('#back-to-top');

/**
 * Affiche ou masque le bouton "Retour en haut"
 * selon la position de défilement (seuil : 400px).
 */
window.addEventListener('scroll', () => {
  if (!backBtn) return;
  backBtn.style.display = window.scrollY > 400 ? 'flex' : 'none';
}, { passive: true });

if (backBtn) {
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   6. ANIMATION DES BARRES DE COMPÉTENCES  —  IntersectionObserver
   ============================================================
   Requis : les barres s'animent quand elles deviennent visibles
   ============================================================ */

/**
 * Observe chaque barre de compétence avec IntersectionObserver.
 * Quand la barre entre dans le viewport, on anime sa largeur
 * jusqu'à la valeur "data-niveau" et on affiche le pourcentage.
 */
function initBars() {
  const barres = $$('.barre');
  if (!barres.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const barre   = entry.target;
      const niveau  = parseInt(barre.getAttribute('data-niveau'), 10) || 0;
      const label   = barre.querySelector('.barre-label');

      /* Délai pour que la transition CSS soit visible */
      setTimeout(() => {
        barre.style.width = niveau + '%';

        /* Compteur animé du pourcentage */
        if (label) {
          let n = 0;
          const step = Math.max(1, Math.ceil(niveau / 40));
          const timer = setInterval(() => {
            n = Math.min(n + step, niveau);
            label.textContent = n + '%';
            if (n >= niveau) clearInterval(timer);
          }, 28);
        }
      }, 150);

      observer.unobserve(barre);
    });
  }, { threshold: 0.25 });

  barres.forEach((b) => observer.observe(b));
}

initBars();

/* ============================================================
   7. RÉVÉLATION AU SCROLL  —  éléments .reveal
   ============================================================ */

/**
 * Ajoute la classe CSS "reveal" aux éléments listés,
 * puis utilise IntersectionObserver pour les rendre visibles
 * (classe "in") en cascade quand ils entrent dans le viewport.
 */
function initReveal() {
  const cibles = [
    '.section-title', '.about-card',
    '.timeline-item', '.competence-groupe',
    '.langues-list li', '.form-group',
    '#btn-envoyer',
  ];

  cibles.forEach((sel) => {
    $$(sel).forEach((el, i) => {
      el.classList.add('reveal');
      /* Délai en cascade : chaque élément apparaît 90ms après le précédent */
      el.style.transitionDelay = (i % 5) * 90 + 'ms';
    });
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -20px 0px' });

  $$('.reveal').forEach((el) => obs.observe(el));
}

initReveal();

/* ============================================================
   8. FORMULAIRE DE CONTACT  —  validation JavaScript côté client
   ============================================================
   Requis : vérifier que les champs ne sont pas vides,
            que l'e-mail est au bon format
   ============================================================ */

/**
 * Valide un champ individuel.
 * Affiche ou efface le message d'erreur associé.
 * @param  {HTMLElement} input   - Le champ à valider
 * @param  {HTMLElement} errEl   - L'élément d'affichage de l'erreur
 * @returns {boolean}            - true si le champ est valide
 */
function validerChamp(input, errEl) {
  const val        = input.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let   message    = '';

  if (!val) {
    message = 'Ce champ est obligatoire.';
  } else if (input.type === 'email' && !emailRegex.test(val)) {
    message = 'Veuillez entrer une adresse e-mail valide.';
  }

  input.classList.toggle('champ-erreur', !!message);
  if (errEl) errEl.textContent = message;
  return !message;
}

/**
 * Initialise la validation du formulaire de contact :
 * - Validation au blur (perte de focus) de chaque champ
 * - Suppression de l'erreur dès la frappe
 * - Soumission : vérifie tout puis affiche le succès
 */
function initFormulaire() {
  const form    = $('#formulaire-contact');
  const btnEnv  = $('#btn-envoyer');
  const succes  = $('#succes-message');
  if (!form) return;

  const champNom    = $('#contact-nom');
  const champEmail  = $('#contact-email');
  const champMsg    = $('#contact-message');
  const errNom      = $('#erreur-nom');
  const errEmail    = $('#erreur-email');
  const errMsg      = $('#erreur-message');

  /* Validation en temps réel au blur */
  if (champNom)   champNom.addEventListener('blur',   () => validerChamp(champNom,   errNom));
  if (champEmail) champEmail.addEventListener('blur', () => validerChamp(champEmail, errEmail));
  if (champMsg)   champMsg.addEventListener('blur',   () => validerChamp(champMsg,   errMsg));

  /* Efface l'erreur dès que l'utilisateur recommence à taper */
  [champNom, champEmail, champMsg].forEach((champ) => {
    if (!champ) return;
    champ.addEventListener('input', () => champ.classList.remove('champ-erreur'));
  });

  /* Soumission du formulaire */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ok1 = validerChamp(champNom,   errNom);
    const ok2 = validerChamp(champEmail, errEmail);
    const ok3 = validerChamp(champMsg,   errMsg);

    if (ok1 && ok2 && ok3) {
      /* Tous les champs sont valides */
      if (btnEnv) {
        btnEnv.disabled     = true;
        btnEnv.innerHTML    = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
      }

      /* Simulation d'un envoi (2 secondes) */
      setTimeout(() => {
        form.reset();
        if (btnEnv) {
          btnEnv.disabled  = false;
          btnEnv.innerHTML = 'Envoyer <i class="fas fa-paper-plane"></i>';
        }
        if (succes) {
          succes.innerHTML = '<i class="fas fa-check-circle"></i> Message envoyé avec succès !';
          setTimeout(() => { succes.innerHTML = ''; }, 5000);
        }
      }, 2000);

    } else {
      /* Animation de secousse sur le bouton si erreur */
      if (btnEnv) {
        btnEnv.style.animation = 'shake 0.45s ease';
        setTimeout(() => { btnEnv.style.animation = ''; }, 500);
      }
    }
  });
}

initFormulaire();

/* Style de l'animation shake injecté dynamiquement */
(function() {
  const s = document.createElement('style');
  s.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-7px); }
      40%      { transform: translateX(7px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
    .champ-erreur {
      border-color: #ef4444 !important;
      box-shadow: 0 0 0 3px rgba(239,68,68,0.15) !important;
    }
  `;
  document.head.appendChild(s);
})();

/* ============================================================
   9. EFFET TYPING  —  header hero
   ============================================================ */

/**
 * Simule une frappe au clavier dans .header-eyebrow,
 * en tapant puis effaçant plusieurs phrases en boucle.
 */
function initTyping() {
  const el = $('.header-eyebrow');
  if (!el) return;

  const phrases = [
    'Développeur Web',
    'Étudiant L2 Informatique',
    'Passionné par le code',
    'Université Iba Der Thiam',
    'Futur Ingénieur Logiciel',
  ];

  let pi = 0, ci = 0, supprime = false, delai = 110;

  function taper() {
    const phrase = phrases[pi];
    el.textContent = supprime
      ? phrase.substring(0, ci - 1)
      : phrase.substring(0, ci + 1);

    supprime ? ci-- : ci++;

    if (!supprime && ci === phrase.length) {
      delai = 1800; supprime = true;
    } else if (supprime && ci === 0) {
      supprime = false;
      pi = (pi + 1) % phrases.length;
      delai = 350;
    } else {
      delai = supprime ? 55 : 110;
    }

    setTimeout(taper, delai);
  }

  setTimeout(taper, 900);

  /* Curseur clignotant via CSS */
  const style = document.createElement('style');
  style.textContent = `
    .header-eyebrow::after {
      content: '|';
      color: #C9A84C;
      animation: caret 0.85s step-end infinite;
      margin-left: 2px;
      font-weight: 300;
    }
    @keyframes caret { 50% { opacity: 0; } }
  `;
  document.head.appendChild(style);
}

initTyping();

/* ============================================================
   10. COMPTEURS ANIMÉS
   ============================================================ */

/**
 * Anime un nombre de 0 jusqu'à la valeur "data-to"
 * quand l'élément entre dans le viewport.
 */
function initCompteurs() {
  const compteurs = $$('[data-to]');
  if (!compteurs.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const fin = parseInt(el.getAttribute('data-to'), 10);
      const t0  = performance.now();
      const dur = 1400;

      function animer(now) {
        const prog  = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - prog, 3); /* ease-out cubic */
        el.textContent = Math.round(eased * fin);
        if (prog < 1) requestAnimationFrame(animer);
      }

      requestAnimationFrame(animer);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  compteurs.forEach((el) => obs.observe(el));
}

initCompteurs();

/* ============================================================
   11. TILT 3D SUR LES CARDS
   ============================================================ */

/**
 * Ajoute un léger effet de perspective 3D aux cards
 * au passage de la souris. Désactivé sur mobile.
 */
function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  $$('.timeline-content, .about-card, .competence-groupe').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left)  / r.width  - 0.5;
      const y  = (e.clientY - r.top)   / r.height - 0.5;
      card.style.transform = `
        perspective(700px)
        rotateX(${(-y * 5).toFixed(1)}deg)
        rotateY(${( x * 5).toFixed(1)}deg)
        translateX(4px)
      `;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

initTilt();

/* ============================================================
   12. EASTER EGG  —  Konami Code
   ============================================================ */

/**
 * Détecte la séquence Konami Code (↑↑↓↓←→←→BA)
 * et affiche une notification surprise.
 */
(function initKonami() {
  const CODE = [
    'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
    'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
    'b', 'a',
  ];
  let idx = 0;

  document.addEventListener('keydown', (e) => {
    if (e.key === CODE[idx]) {
      idx++;
      if (idx === CODE.length) {
        idx = 0;
        afficherToast('🎮 Konami Code trouvé ! Tu es un pro du clavier !');
      }
    } else {
      idx = 0;
    }
  });
})();

/* ============================================================
   13. TOAST NOTIFICATION
   ============================================================ */

/**
 * Affiche une notification toast temporaire en bas de l'écran.
 * @param {string} message  - Le texte à afficher
 * @param {number} duree    - Durée en millisecondes (défaut 3500)
 */
function afficherToast(message, duree = 3500) {
  const ancien = $('#smn-toast');
  if (ancien) ancien.remove();

  const toast = document.createElement('div');
  toast.id = 'smn-toast';
  toast.textContent = message;

  Object.assign(toast.style, {
    position:      'fixed',
    bottom:        '5rem',
    left:          '50%',
    transform:     'translateX(-50%) translateY(16px)',
    background:    '#0B1D3A',
    color:         '#fff',
    border:        '1px solid #C9A84C',
    borderRadius:  '50px',
    padding:       '0.8rem 1.8rem',
    fontSize:      '0.88rem',
    fontFamily:    'Inter, sans-serif',
    zIndex:        '9999',
    boxShadow:     '0 4px 24px rgba(0,0,0,0.5)',
    opacity:       '0',
    transition:    'opacity 0.3s ease, transform 0.3s ease',
    pointerEvents: 'none',
    whiteSpace:    'nowrap',
  });

  document.body.appendChild(toast);

  /* Apparition */
  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  /* Disparition */
  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(16px)';
    setTimeout(() => toast.remove(), 300);
  }, duree);
}

/* ============================================================
   14. ANIMATION D'ENTRÉE DE PAGE
   ============================================================ */

(function initEntreePage() {
  const style = document.createElement('style');
  style.textContent = `
    #hero .header-content {
      opacity: 0;
      transform: translateY(30px);
      animation: entreeHero 0.9s 0.15s cubic-bezier(0.4,0,0.2,1) forwards;
    }
    @keyframes entreeHero {
      to { opacity: 1; transform: translateY(0); }
    }
    #navbar {
      opacity: 0;
      animation: entreeNav 0.5s 0.05s ease forwards;
    }
    @keyframes entreeNav { to { opacity: 1; } }
  `;
  document.head.appendChild(style);
})();

/* ============================================================
   15. CURSEUR PERSONNALISÉ  —  desktop uniquement
   ============================================================ */

/**
 * Remplace le curseur par un point doré + anneau avec traînée.
 * Grossit sur les éléments interactifs.
 * Désactivé sur les appareils tactiles.
 */
function initCurseur() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const point  = document.createElement('div');
  const anneau = document.createElement('div');
  point.id  = 'cur-point';
  anneau.id = 'cur-anneau';

  const base = 'position:fixed;top:0;left:0;border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);opacity:0;transition:opacity .3s;';
  point.style.cssText  = base + 'width:8px;height:8px;background:#C9A84C;';
  anneau.style.cssText = base + 'width:30px;height:30px;border:1.5px solid rgba(201,168,76,0.65);transition:opacity .3s,width .2s,height .2s,border-color .2s;';

  document.body.appendChild(point);
  document.body.appendChild(anneau);

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    point.style.left    = mx + 'px';
    point.style.top     = my + 'px';
    point.style.opacity  = '1';
    anneau.style.opacity = '0.75';
  });

  /* Traînée fluide de l'anneau */
  (function boucleAnneau() {
    rx += (mx - rx) * 0.10;
    ry += (my - ry) * 0.10;
    anneau.style.left = rx + 'px';
    anneau.style.top  = ry + 'px';
    requestAnimationFrame(boucleAnneau);
  })();

  /* Grossissement sur les éléments interactifs */
  $$('a, button, input, textarea, .timeline-content, .langues-list li, .competence-groupe').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      point.style.transform  = 'translate(-50%,-50%) scale(1.8)';
      anneau.style.width     = '44px';
      anneau.style.height    = '44px';
      anneau.style.borderColor = 'rgba(0,200,255,0.75)';
    });
    el.addEventListener('mouseleave', () => {
      point.style.transform  = 'translate(-50%,-50%) scale(1)';
      anneau.style.width     = '30px';
      anneau.style.height    = '30px';
      anneau.style.borderColor = 'rgba(201,168,76,0.65)';
    });
  });

  document.addEventListener('mouseleave', () => {
    point.style.opacity  = '0';
    anneau.style.opacity = '0';
  });
}

initCurseur();

/* ============================================================
   16. CONSOLE SIGNATURE
   ============================================================ */
console.log(
  '%c SMN. \n%c CV Interactif — Serigne Mourtada Ndiaye\n Université Iba Der Thiam de Thiès — L2 Informatique\n HTML5 · CSS3 · JavaScript Vanilla',
  'color:#C9A84C;font-family:monospace;font-size:22px;font-weight:bold;background:#0B1D3A;padding:10px 18px;border-radius:6px;display:block;',
  'color:#94a3b8;font-size:12px;'
);
