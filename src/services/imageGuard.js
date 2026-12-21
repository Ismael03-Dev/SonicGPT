const CLAIMS = [
    /\b(voici|voilà|ci-joint)\b[^.!?\n]{0,50}\b(image|photo|dessin|illustration|version|résultat|visuel|logo)\b/i,
    /\bj['’]ai (bien |déjà |maintenant )?(modifié|retouché|changé|généré|créé|dessiné|ajouté|enlevé|supprimé|appliqué)\b[^.!?\n]{0,60}\b(image|photo|dessin|logo|version|illustration)/i,
    /\b(image|photo|dessin|version)\b[^.!?\n]{0,25}\b(modifiée|retouchée|générée|créée|ci-dessous|ci-jointe|mise à jour)\b/i
];

const NUDGE = "[Système] Tu viens d'affirmer avoir envoyé ou modifié une image, mais aucun outil n'a été appelé : rien n'a été envoyé à l'utilisateur. Appelle maintenant edit_image (pour modifier la dernière image de la conversation) ou generate_image (pour en créer une nouvelle), puis confirme en une phrase.";

function claimsImage(text) {
    const value = String(text || "");
    if (/comment |how to /i.test(value)) return false;
    return CLAIMS.some(pattern => pattern.test(value));
}

function modelFacing(result) {
    if (result && result.base64) {
        return { success: true, type: result.type, note: "Média généré et envoyé automatiquement à l'utilisateur." };
    }
    if (result && result.error) {
        return { error: result.error, consigne: "L'outil a échoué : rien n'a été envoyé à l'utilisateur. Dis-le honnêtement, sans prétendre avoir envoyé une image, et propose de réessayer." };
    }
    return result;
}

function mediaMarker(tool, prompt) {
    const action = tool === "edit_image" ? "modifiée" : "générée";
    return `[Image ${action} et envoyée : ${String(prompt || "").slice(0, 200)}]`;
}

module.exports = { claimsImage, modelFacing, mediaMarker, NUDGE };
