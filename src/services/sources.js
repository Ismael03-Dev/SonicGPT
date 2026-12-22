function collectSources(name, result, list) {
    if (!result) return;
    if (name === "web_search" && Array.isArray(result.results)) {
        result.results.forEach(r => r && /^https?:\/\//.test(r.url || "") && list.push({ title: r.title || r.url, url: r.url }));
    }
    if (name === "web_fetch" && /^https?:\/\//.test(result.url || "")) {
        list.push({ title: result.url, url: result.url });
    }
}

function uniqueSources(list, max = 6) {
    const seen = new Set();
    return list.filter(s => (seen.has(s.url) ? false : seen.add(s.url))).slice(0, max);
}

module.exports = { collectSources, uniqueSources };
