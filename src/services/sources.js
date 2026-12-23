const clean = text => String(text || "").replace(/[#*_>\[\]|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 140);
const wantsLinks = text => /\b(liens?|sites?|urls?|sources?|links?|websites?)\b|où (trouver|acheter|télécharger|recharger)/i.test(text || "");
const linksText = list => list.length ? "\n\n🔗 Liens\n\n" + list.slice(0, 4).map((s, i) => `${i + 1}. ${s.title}\n${s.url}${s.snippet ? "\n" + s.snippet : ""}`).join("\n\n") : "";

function collectSources(name, result, list) {
    if (!result) return;
    if (name === "web_search" && Array.isArray(result.results)) {
        result.results.forEach(r => r && /^https?:\/\//.test(r.url || "") && list.push({ title: r.title || r.url, url: r.url, snippet: clean(r.snippet) }));
    }
    if (name === "web_fetch" && /^https?:\/\//.test(result.url || "")) {
        list.push({ title: result.url, url: result.url });
    }
}

function uniqueSources(list, max = 6) {
    const seen = new Set();
    return list.filter(s => (seen.has(s.url) ? false : seen.add(s.url))).slice(0, max);
}

module.exports = { collectSources, uniqueSources, wantsLinks, linksText };
