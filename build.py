"""Build the MyFileHub site.

Source lives in src/ and site.config.json. Running this script writes the
finished pages (index.html, profiles.html, ...) plus styles.css and app.js
into the repo root, which GitHub Pages serves.

    python3 build.py

To add a page: write src/pages/<name>.html with just the page's content,
then add one entry to "pages" in site.config.json and run this script.
The header nav, footer, and current-page highlight are generated for you.
"""
import json
import pathlib
import shutil

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
config = json.loads((ROOT / "site.config.json").read_text(encoding="utf-8"))
layout = (SRC / "layout.html").read_text(encoding="utf-8")
site = config["site_name"]

# Version the shared files by content hash, so browsers fetch fresh copies after each build.
import hashlib
def asset_version(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:10]
CSS_V = asset_version(SRC / "styles.css")
JS_V = asset_version(SRC / "app.js")


NAV_ICONS = {
    "index.html": '<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    "health.html": '<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    "profiles.html": '<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.2a3.5 3.5 0 0 1 0 6.6"/></svg>',
    "details.html": '<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    "shortcuts.html": '<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10"/></svg>',
}
def nav_html(current_file):
    links = []
    for page in config["pages"]:
        if page.get("hidden_from_nav"):
            continue
        current = ' aria-current="page"' if page["file"] == current_file else ""
        icon = NAV_ICONS.get(page["file"], "")
        links.append(f'<a href="{page["file"]}"{current}>{icon}<span class="nav-label">{page["label"]}</span></a>')
    return "\n      ".join(links)


def footer_html():
    links = " · ".join(f'<a href="{l["href"]}">{l["label"]}</a>' for l in config["footer_links"])
    return f"<span>© {site}</span>\n    <span>{links}</span>"


def title_for(page):
    return site if page["file"] == "index.html" else f'{page["title"]} · {site}'


for page in config["pages"]:
    content = (SRC / "pages" / page["content"]).read_text(encoding="utf-8")
    extra = page.get("header_extra")
    extra_html = (SRC / "partials" / extra).read_text(encoding="utf-8").rstrip() if extra else ""
    out = (layout
           .replace('href="styles.css"', f'href="styles.css?v={CSS_V}"')
           .replace('src="app.js"', f'src="app.js?v={JS_V}"')
           .replace("{{title}}", title_for(page))
           .replace("{{description}}", page["description"])
           .replace("{{site_name}}", site)
           .replace("{{nav}}", nav_html(page["file"]))
           .replace("{{header_extra}}", extra_html)
           .replace("{{footer}}", footer_html())
           .replace("{{content}}", content.rstrip()))
    (ROOT / page["file"]).write_text(out, encoding="utf-8")
    print("built", page["file"])

shutil.copy(SRC / "styles.css", ROOT / "styles.css")
shutil.copy(SRC / "app.js", ROOT / "app.js")
print("copied styles.css and app.js")
