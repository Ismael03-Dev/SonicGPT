const { CREATOR_INFO } = require("../config/models");

const UPDATED = "22 décembre 2026";
const CONTACT = `<a href="${CREATOR_INFO.github}">${CREATOR_INFO.github}</a> ou <a href="${CREATOR_INFO.facebookUrl}">Facebook</a>`;

const PAGES = {
    privacy: {
        title: "Politique de confidentialité",
        body: `
<h2>1. Qui sommes-nous</h2>
<p>HedgehogAI est un assistant IA édité par ${CREATOR_INFO.name}. Contact : ${CONTACT}.</p>
<h2>2. Données collectées</h2>
<ul>
<li>Ton compte Google : adresse e-mail, nom et photo de profil, uniquement pour te connecter.</li>
<li>Tes conversations : messages, images et enregistrements vocaux que tu envoies, et les réponses générées.</li>
<li>La mémoire : de courtes informations utiles sur toi (prénom, métier, préférences…), que tu peux consulter, désactiver et effacer.</li>
<li>Sur Messenger : ton identifiant et ton nom, pour séparer les conversations de chaque personne.</li>
<li>Des données techniques : adresse IP (limitation des abus) et compteurs d'usage quotidiens.</li>
<li>Tes clés API : seule une empreinte irréversible est conservée, jamais la clé elle-même.</li>
</ul>
<h2>3. Utilisation</h2>
<p>Ces données servent à fournir le service, à personnaliser les réponses, à limiter les abus et à sécuriser les comptes. Nous ne vendons pas tes données, il n'y a pas de publicité, et nous n'entraînons pas de modèle avec tes conversations.</p>
<h2>4. Prestataires</h2>
<p>Pour fonctionner, tes messages transitent par des services tiers : Groq (génération de texte), Tavily (recherche web), Cloudflare (génération d'images et transcription audio), un service d'hébergement d'images et un service de retouche (modification d'images), un service de synthèse vocale, Google (connexion), Turso (base de données) et Vercel (hébergement). Chacun applique sa propre politique de confidentialité.</p>
<h2>5. Conservation</h2>
<p>Tes conversations et ta mémoire sont conservées jusqu'à ce que tu les supprimes. Sur Messenger, l'historique d'une conversation est effacé après une période d'inactivité.</p>
<h2>6. Tes droits</h2>
<p>Depuis les Paramètres du site, tu peux désactiver et effacer la mémoire, exporter toutes tes données, supprimer tes conversations et supprimer définitivement ton compte. Sur Messenger, écris « sonic oublie-moi » pour effacer ce que HedgehogAI sait de toi.</p>
<h2>7. Sécurité</h2>
<p>Nous protégeons les données avec des moyens raisonnables (connexions chiffrées, clés hachées), sans pouvoir garantir une sécurité absolue. N'envoie jamais de mots de passe, de données bancaires ou d'informations très sensibles.</p>
<h2>8. Contact</h2>
<p>Pour toute question ou demande : ${CONTACT}.</p>`
    },
    terms: {
        title: "Conditions d'utilisation",
        body: `
<h2>1. Le service</h2>
<p>HedgehogAI est un assistant IA accessible par le site, par Messenger et par une API. En l'utilisant, tu acceptes ces conditions.</p>
<h2>2. Les réponses peuvent contenir des erreurs</h2>
<p>Une IA peut se tromper. Vérifie les informations importantes. HedgehogAI ne remplace pas un médecin, un avocat, un conseiller financier ou tout autre professionnel.</p>
<h2>3. Usage acceptable</h2>
<p>Il est interdit d'utiliser HedgehogAI pour des activités illégales, du harcèlement, des contenus sexuels, violents ou haineux, des tentatives de piratage, du spam, ou pour contourner les limites du service.</p>
<h2>4. Compte, limites et clés API</h2>
<p>Chaque compte dispose d'un nombre de messages par jour. Tes clés API sont personnelles et secrètes : tu es responsable de leur usage. Nous pouvons limiter, suspendre ou supprimer un compte ou une clé en cas d'abus.</p>
<h2>5. Disponibilité</h2>
<p>Le service est fourni « tel quel », sans garantie de disponibilité continue. Il peut évoluer ou s'interrompre.</p>
<h2>6. Contenu</h2>
<p>Tu restes propriétaire de ce que tu envoies et tu es responsable de l'usage que tu fais des réponses générées.</p>
<h2>7. Modifications</h2>
<p>Ces conditions peuvent évoluer ; la date de mise à jour figure en haut de cette page.</p>
<h2>8. Contact</h2>
<p>${CONTACT}.</p>`
    }
};

const CSS = `
:root { --bg:#efeee9; --text:#1f1f1d; --muted:#77756d; --accent:#2f6bff; }
@media (prefers-color-scheme: dark) { :root { --bg:#1a1a18; --text:#f2f1ec; --muted:#a3a198; } }
body { margin:0; background:var(--bg); color:var(--text); font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; line-height:1.7; }
main { max-width:720px; margin:0 auto; padding:32px 20px 64px; }
h1 { font-family:Georgia,"Times New Roman",serif; font-weight:500; font-size:34px; margin:12px 0 4px; }
h2 { font-size:18px; margin:28px 0 6px; }
p, li { color:var(--text); } small, .back { color:var(--muted); }
a { color:var(--accent); }
`;

function renderLegal(key) {
    const page = PAGES[key];
    if (!page) return null;
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title>${page.title} · HedgehogAI</title><style>${CSS}</style></head><body><main><a class="back" href="/">← Retour à HedgehogAI</a><h1>${page.title}</h1><small>Dernière mise à jour : ${UPDATED}</small>${page.body}</main></body></html>`;
}

module.exports = { renderLegal };
