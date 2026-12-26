const I = require("./icons");

const LOGO = "/icons/512.png?v=3";

const SUGGESTIONS = [
    ["Créer une image", "Dessine un paysage futuriste au coucher du soleil"],
    ["Apprendre", "Explique-moi simplement comment fonctionne l'intelligence artificielle"],
    ["Coder", "Écris une fonction JavaScript qui trie un tableau d'objets par date"],
    ["Rechercher", "Quelles sont les dernières actualités technologiques ?"]
].map(([label, prompt]) => `<button type="button" data-prompt="${prompt}"><b>${label}</b><span>${prompt}</span></button>`).join("");

module.exports = `
<div id="loginScreen" class="login">
  <img src="${LOGO}" alt="HedgehogAI">
  <h2>Bienvenue sur HedgehogAI</h2>
  <p class="lead">Ton assistant IA pour écrire, coder, apprendre et créer des images.</p>
  <a href="/api/auth/google" class="google-btn">
    <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="">
    Continuer avec Google
  </a>
  <small class="legal">Connexion sécurisée via Google · <a href="/legal/privacy">Confidentialité</a> · <a href="/legal/terms">Conditions</a></small>
</div>

<div id="app" class="app" style="display:none">
  <div id="overlay" class="overlay"></div>
  <aside id="sidebar" class="sidebar" aria-label="Conversations">
    <div class="side-top"><img src="${LOGO}" alt=""><b>HedgehogAI</b></div>
    <button id="newChatBtn" class="new-chat">${I.plus}Nouvelle conversation</button>
    <div id="convList" class="conv-list"></div>
    <div id="usage" class="usage" style="display:none"><span id="usageText"></span><div class="bar"><i id="usageBar"></i></div></div>
    <button id="settingsBtn" class="side-link">${I.sliders}Paramètres</button>
    <button id="keysBtn" class="side-link">${I.key}Clés API</button>
    <div class="profile">
      <img id="userAvatar" alt="">
      <span id="userName">Utilisateur</span>
      <button id="logoutBtn">Quitter</button>
    </div>
  </aside>

  <main id="panel" class="panel empty">
    <div class="topbar">
      <button id="menuBtn" class="round menu-btn" aria-label="Ouvrir le menu">${I.menu}</button>
      <span></span>
      <button id="topNewBtn" class="round" aria-label="Nouvelle conversation">${I.edit}</button>
    </div>
    <div id="scroll" class="scroll">
      <div class="hero">
        <img src="${LOGO}" alt="">
        <h2 id="heroTitle">Que veux-tu créer ?</h2>
        <div id="suggest" class="suggest">${SUGGESTIONS}</div>
      </div>
      <div id="messages" role="log" aria-live="polite"></div>
    </div>
    <div class="composer-wrap">
      <div class="composer">
        <div id="preview" class="preview"><img id="previewImg" alt="Image jointe"><button id="removeImg" aria-label="Retirer l'image">${I.x}</button></div>
        <textarea id="textInput" rows="1" placeholder="Demande quelque chose à HedgehogAI" aria-label="Message"></textarea>
        <div class="tools">
          <input type="file" id="fileInput" accept="image/*" style="display:none">
          <button id="attachBtn" class="tool" aria-label="Joindre une image">${I.plus}</button>
          <div class="model-wrap">
            <button id="modelBtn" type="button" class="chip" aria-haspopup="listbox" aria-expanded="false"><span id="modelLabel">HedgehogAI-1</span>${I.chevron}</button>
            <div id="modelMenu" class="menu" role="listbox"></div>
          </div>
          <span class="spacer"></span>
          <button id="micBtn" class="tool" aria-label="Dicter un message">${I.mic}</button>
          <button id="sendBtn" aria-label="Envoyer">${I.up}</button>
        </div>
      </div>
      <p class="foot">HedgehogAI peut se tromper. Vérifie les informations importantes.</p>
    </div>
  </main>
</div>

<div id="settingsModal" class="modal" role="dialog" aria-label="Paramètres">
  <div class="modal-card">
    <div class="modal-head"><h3>Paramètres</h3><button id="closeSettings" class="round" aria-label="Fermer">${I.x}</button></div>
    <h4 class="sec">Apparence</h4>
    <div class="seg" data-pref="theme"><button data-v="system">Système</button><button data-v="light">Clair</button><button data-v="dark">Sombre</button></div>
    <div class="seg" data-pref="size"><button data-v="normal">Texte normal</button><button data-v="large">Grand texte</button></div>
    <h4 class="sec">Personnalisation</h4>
    <textarea id="customInput" maxlength="600" placeholder="Ex : réponds de façon courte, tutoie-moi" aria-label="Instructions personnalisées"></textarea>
    <h4 class="sec">Mémoire</h4>
    <label class="switch"><input type="checkbox" id="memToggle"><span>HedgehogAI retient des informations utiles sur moi</span></label>
    <div id="memList" class="keylist"></div>
    <button id="memClear" class="ghost danger" style="display:none">Tout effacer</button>
    <h4 class="sec">Mes données</h4>
    <div class="btn-row"><button id="exportBtn" class="ghost">Exporter mes données</button><button id="deleteAccountBtn" class="ghost danger">Supprimer mon compte</button></div>
    <p class="muted"><a href="/legal/privacy" target="_blank" rel="noopener">Confidentialité</a> · <a href="/legal/terms" target="_blank" rel="noopener">Conditions d’utilisation</a></p>
  </div>
</div>

<div id="keysModal" class="modal" role="dialog" aria-label="Clés API">
  <div class="modal-card">
    <div class="modal-head"><h3>Clés API</h3><button id="closeKeys" class="round" aria-label="Fermer">${I.x}</button></div>
    <p class="muted">Utilise HedgehogAI dans tes propres applications, avec un format compatible OpenAI. Garde tes clés secrètes.</p>
    <div id="newKeyBox" class="newkey" style="display:none">
      <small>Copie cette clé maintenant : elle ne sera plus jamais affichée.</small>
      <div class="newkey-row"><code id="newKeyValue"></code><button id="copyKey" class="copy" type="button">${I.copy}<em>Copier</em></button></div>
    </div>
    <form id="keyForm" class="keyform">
      <input id="keyName" maxlength="40" placeholder="Nom de la clé (ex : mon site)" required>
      <button type="submit">Créer une clé</button>
    </form>
    <div id="keyList" class="keylist"></div>
    <pre id="keyDoc" class="keydoc"></pre>
  </div>
</div>

<div id="lightbox" role="dialog" aria-label="Aperçu de l'image">
  <img id="lightboxImg" alt="">
  <div class="lb-actions"><a id="downloadBtn" download="sonicgpt_image.jpg">Télécharger</a><button id="closeLightbox">Fermer</button></div>
</div>
`;
