const styles = require("../web/styles");
const markup = require("../web/markup");
const script = require("../web/script");
const icons = require("../web/icons");

const HEAD = [
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="color-scheme" content="light dark">',
    '<meta name="theme-color" content="#efeee9" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="#1a1a18" media="(prefers-color-scheme: dark)">',
    "<title>SonicGPT</title>",
    '<link rel="icon" type="image/jpeg" href="https://i.imgur.com/c4BriR6.jpeg">',
    '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">',
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>',
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>'
].join("\n");

function renderChatPage() {
    return [
        "<!DOCTYPE html>",
        '<html lang="fr">',
        "<head>",
        HEAD,
        "<style>" + styles + "</style>",
        "</head>",
        "<body>",
        markup,
        "<script>var ICONS = " + JSON.stringify(icons) + ";</script>",
        "<script>" + script + "</script>",
        "</body>",
        "</html>"
    ].join("\n");
}

module.exports = { renderChatPage };
