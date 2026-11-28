#!/usr/bin/env python3
"""
NZEE website builder.
Renders src/pages/*.html (Jinja2) into public/<slug>/index.html, plus sitemap.xml.

    pip install jinja2
    python3 src/build.py

Edit site details (email, phone, social links, analytics IDs) in SITE below.
"""
import json, re, time, datetime, os, sys
from pathlib import Path
from jinja2 import Environment, FileSystemLoader, select_autoescape

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
sys.path.insert(0, str(Path(__file__).resolve().parent))
from twoline import twoline
PREVIEW = "--preview" in sys.argv          # relative links: open from any folder or host
OUT = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else ROOT / "public"

# --------------------------------------------------------------------------
# SITE SETTINGS  (items marked TODO need the client's real details)
# --------------------------------------------------------------------------
SITE = {
    "name": "New Zealand Exclusive Expeditions",
    "short": "NZEE",
    "url": "https://www.nzee.co.nz",                 # TODO: final domain
    "credit_url": "",                                 # Openflow website for the footer credit, e.g. "https://openflow.co.nz"
    "slogan": "Exceptional journeys. Uncompromising standards. Absolute discretion.",
    "city": "Christchurch",
    "email": "nzexclusiveexpeditions@gmail.com",     # TODO: replace with business email e.g. concierge@domain
    "phone": "+64 3 000 0000",                       # TODO: real number
    "phone_href": "+6430000000",
    "wechat": "NZEE-Concierge",                      # TODO
    "social": {                                      # TODO: real profiles
        "instagram": "#", "linkedin": "#", "facebook": "#",
        "whatsapp": "https://wa.me/6430000000",
    },
    "ga_id": "",                 # e.g. "G-XXXXXXX" — loads only after visitor consent
    "turnstile_sitekey": "",     # Cloudflare Turnstile site key (optional, recommended)
    "gsc_verification": "",      # Google Search Console meta token (optional)
}

SERVICES = [
    {"slug": "executive-transportation", "num": "01", "title": "Luxury Executive Transportation", "nav": "Executive Transportation",
     "short": "Private chauffeured travel in vehicles selected for you.", "icon": "car", "img": "road-aoraki"},
    {"slug": "security-personal-protection", "num": "02", "title": "Security & Personal Protection", "nav": "Security & Personal Protection",
     "short": "Discreet protection, woven into the journey.", "icon": "shield", "img": "security-coat"},
    {"slug": "bespoke-travel-management", "num": "03", "title": "Bespoke Travel & Destination Management", "nav": "Bespoke Travel Management",
     "short": "Your itinerary, flawlessly executed on the ground.", "icon": "compass", "img": "tekapo-church-lupins"},
    {"slug": "vip-concierge", "num": "04", "title": "VIP Concierge & Lifestyle", "nav": "VIP Concierge",
     "short": "Every reservation, request and detail, handled.", "icon": "bell", "img": "dining-waterfront"},
    {"slug": "language-cultural-assistance", "num": "05", "title": "Language & Cultural Assistance", "nav": "Language & Cultural Assistance",
     "short": "Interpreters, translators and cultural care.", "icon": "globe", "img": "christchurch-avon"},
    {"slug": "on-location-guest-support", "num": "06", "title": "Dedicated On-Location Guest Support", "nav": "Dedicated Guest Support",
     "short": "A personal representative, beside you throughout.", "icon": "person", "img": "lodge-window"},
]

DESTINATIONS = [
    {"name": "Queenstown", "photo": "queenstown-dusk", "region": "Otago", "coord": "45.03° S · 168.66° E", "art": "41|dusk", "x": 168.66, "y": -45.03,
     "d": "The South Island's alpine capital on the shores of Lake Wakatipu, framed by The Remarkables. Fine dining, wineries, golf and adventure, all within minutes."},
    {"name": "Wānaka", "photo": "wanaka-tree", "region": "Otago", "coord": "44.70° S · 169.13° E", "art": "7|glacier", "x": 169.13, "y": -44.70,
     "d": "A quieter, more contemplative lakeside retreat and the gateway to Mount Aspiring National Park, with world-class skiing nearby in winter."},
    {"name": "Aoraki / Mount Cook", "photo": "aoraki-sunset-lake", "region": "Canterbury", "coord": "43.59° S · 170.14° E", "art": "3|night", "x": 170.14, "y": -43.59,
     "d": "New Zealand's highest peak at 3,724 metres, surrounded by glaciers, alpine valleys and some of the country's most spectacular scenic flights."},
    {"name": "Lake Tekapo", "photo": "tekapo-church-lupins", "region": "Mackenzie", "coord": "44.00° S · 170.48° E", "art": "19|turquoise", "x": 170.48, "y": -44.00,
     "d": "Turquoise glacial waters and some of the clearest night skies on Earth, within the Aoraki Mackenzie International Dark Sky Reserve."},
    {"name": "Milford Sound", "photo": "milford-mitre", "region": "Fiordland", "coord": "44.67° S · 167.93° E", "art": "23|fiord", "x": 167.93, "y": -44.67,
     "d": "Sheer granite peaks rise from dark fiord waters beneath Mitre Peak, laced with waterfalls. Arrive by road, by private aircraft or by helicopter."},
    {"name": "Fiordland National Park", "photo": "milford-falls", "region": "Southland", "coord": "45.41° S · 167.72° E", "art": "11|forest", "x": 167.72, "y": -45.41,
     "d": "New Zealand's largest national park: remote sounds, ancient rainforest and silence, with Te Anau as its gateway."},
    {"name": "Christchurch", "photo": "christchurch-avon", "region": "Canterbury", "coord": "43.53° S · 172.64° E", "art": "5|garden", "x": 172.64, "y": -43.53,
     "d": "The Garden City and our home. The South Island's principal international gateway, and the natural beginning of many journeys."},
    {"name": "Canterbury High Country", "photo": "highcountry-road", "region": "Canterbury", "coord": "42.94° S · 171.56° E", "art": "29|tussock", "x": 171.56, "y": -42.94,
     "d": "Vast tussock basins, braided rivers and historic high-country stations, crossed by the dramatic alpine road over Arthur's Pass."},
    {"name": "Central Otago", "photo": "vineyard", "region": "Otago", "coord": "45.04° S · 169.20° E", "art": "13|vine", "x": 169.20, "y": -45.04,
     "d": "Sun-drenched schist landscapes, gold-rush heritage and some of the world's most celebrated Pinot Noir."},
    {"name": "Marlborough", "photo": "vineyard-rows", "region": "Marlborough", "coord": "41.51° S · 173.96° E", "art": "17|vineyard", "x": 173.96, "y": -41.51,
     "d": "New Zealand's largest wine region and the home of its acclaimed Sauvignon Blanc, beside the sheltered waterways of the Marlborough Sounds."},
    {"name": "Kaikōura", "photo": "kaikoura-coast", "region": "Canterbury", "coord": "42.40° S · 173.68° E", "art": "31|ocean", "x": 173.68, "y": -42.40,
     "d": "Where snow-capped mountains meet the Pacific. Encounters with whales, dolphins and fur seals in their natural habitat."},
    {"name": "The West Coast", "photo": "glacier-valley", "region": "Te Tai Poutini", "coord": "43.39° S · 170.18° E", "art": "37|rain", "x": 170.18, "y": -43.39,
     "d": "Wild coastline, rainforest and the Franz Josef and Fox glaciers descending towards the sea."},
    {"name": "The Southern Alps", "photo": "peaks-snow", "region": "Kā Tiritiri o te Moana", "coord": "43.50° S · 170.50° E", "art": "2|alps", "x": 170.9, "y": -43.15,
     "d": "The great mountain spine of the South Island, stretching some 500 kilometres, and the backdrop to almost every journey we arrange."},
]

PHOTOS = json.loads((Path(__file__).resolve().parent / "photos.json").read_text(encoding="utf-8"))
# "remote": photos load from the Unsplash CDN (free licence, hotlinking allowed).
# "local":  run tools/fetch_photos.py first, then photos are served from /assets/photos/ (recommended for launch / China).
PHOTO_MODE = os.environ.get("NZEE_PHOTOS", "remote")


def ph(key, w=2000, h=None, q=80):
    p = PHOTOS[key]
    if PHOTO_MODE == "local":
        return f"/assets/photos/{key}-{2400 if w > 1600 else 1200}.jpg"
    extra = f"&h={h}&fit=crop" if h else ""
    return f"https://images.unsplash.com/{p['cdn']}?auto=format&w={w}&q={q}{extra}"


def srcset(key, widths=(640, 1080, 1600, 2400, 3200)):
    if PHOTO_MODE == "local":
        return f"/assets/photos/{key}-1200.jpg 1200w, /assets/photos/{key}-2400.jpg 2400w"
    return ", ".join(f"{ph(key, w)} {w}w" for w in widths)


def img(key, cls="", sizes="100vw", eager=False, pos="", alt=None):
    a = PHOTOS[key]["alt"] if alt is None else alt
    style = f' style="object-position:{pos}"' if pos else ""
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    return (f'<img class="{cls}" src="{ph(key, 1600)}" srcset="{srcset(key)}" sizes="{sizes}" '
            f'alt="{a}"{style} {load}>')


VIDEOS = json.loads((Path(__file__).resolve().parent / "videos.json").read_text(encoding="utf-8"))
# "remote": 4K films stream from the Pexels CDN (free licence).
# "local":  run tools/fetch_videos.sh first, then films are served from /assets/video/films/.
VIDEO_MODE = os.environ.get("NZEE_VIDEOS", "remote")


def vid_tiers(key):
    v = VIDEOS[key]
    if VIDEO_MODE == "local":
        return {t: f"/assets/video/films/{key}-{t}.mp4" for t in v["files"]}
    return {t: f"https://videos.pexels.com/video-files/{v['id']}/{f}" for t, f in v["files"].items()}


def film(key, cls="film", start=0, loop=True):
    """A <video> whose resolution tier (720p-4K) is chosen client-side by viewport, DPR and connection."""
    v = VIDEOS[key]
    tiers = json.dumps(vid_tiers(key)).replace('"', "&quot;")
    return (f'<video class="{cls}" muted playsinline {"loop" if loop else ""} preload="none" '
            f'poster="{ph(v["poster"], 1600)}" data-film="{tiers}" data-start="{start}" aria-hidden="true"></video>')


COUNTRIES = ["Hong Kong SAR", "Singapore", "Mainland China", "India", "United States", "Australia",
             "United Kingdom", "United Arab Emirates", "Canada", "France", "Germany", "Japan", "Malaysia",
             "Saudi Arabia", "Switzerland", "Taiwan", "New Zealand", "Other"]

# --------------------------------------------------------------------------
def org_schema(page):
    data = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": ["TravelAgency", "LocalBusiness"], "@id": SITE["url"] + "/#org",
             "name": SITE["name"], "alternateName": SITE["short"], "url": SITE["url"],
             "logo": SITE["url"] + "/assets/img/logo-full-sm.webp", "image": ph("hero-aoraki-dusk", 1200, 630),
             "slogan": SITE["slogan"], "email": SITE["email"], "telephone": SITE["phone"],
             "address": {"@type": "PostalAddress", "addressLocality": "Christchurch", "addressRegion": "Canterbury", "addressCountry": "NZ"},
             "areaServed": {"@type": "Place", "name": "South Island, New Zealand"},
             "knowsLanguage": ["en", "zh", "hi"],
             "description": "Luxury executive transportation, security and personal protection, destination management and VIP concierge services throughout New Zealand's South Island."},
            {"@type": "WebPage", "name": page["title"], "url": SITE["url"] + "/" + page["slug"],
             "description": page["description"], "isPartOf": {"@id": SITE["url"] + "/#org"}},
        ],
    }
    if page.get("faq"):
        data["@graph"].append({"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}}
            for q, a in page["faq"]]})
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def build():
    env = Environment(loader=FileSystemLoader([str(SRC / "templates"), str(SRC / "pages")]),
                      autoescape=select_autoescape([]), trim_blocks=False, lstrip_blocks=False)
    import unicodedata
    def slug(t):
        t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()
        return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    env.filters["slug"] = slug
    build_id = str(int(time.time()))
    client_cfg = json.dumps({"ga": SITE["ga_id"], "turnstile": SITE["turnstile_sitekey"], "endpoint": "/api/enquiry", "email": SITE["email"]})
    pages = []
    for f in sorted((SRC / "pages").glob("*.html")):
        text = f.read_text(encoding="utf-8")
        m = re.match(r"\{#\s*(\{.*?\})\s*#\}", text, re.S)
        meta = json.loads(m.group(1))
        meta.setdefault("key", f.stem)
        meta.setdefault("section", "")
        pages.append((f.name, meta))

    faq_data = json.loads((SRC / "faq.json").read_text(encoding="utf-8"))
    for name, meta in pages:
        if meta["key"] == "faq":
            meta["faq"] = [(x["q"], x["a"]) for grp in faq_data for x in grp["items"]]
        meta["schema"] = org_schema(meta)
        tpl = env.get_template(name)
        html = tpl.render(page=meta, site=SITE, services=SERVICES, destinations=DESTINATIONS, photos=PHOTOS, ph=ph, srcset=srcset, img=img, img_fn=img, film=film, videos=VIDEOS, vid_tiers=vid_tiers,
                          countries=COUNTRIES, faq=faq_data, build=build_id,
                          year=datetime.date.today().year, client_config=client_cfg)
        html = re.sub(r"\n\s*\n+", "\n", html)
        html = twoline(html)
        if PREVIEW:
            depth = 0 if meta["slug"] in ("", "404") else meta["slug"].count("/") + 1
            pre = "../" * depth or "./"
            def fix(m):
                attr, path = m.group(1), m.group(2)
                if path.startswith("api/"):
                    return m.group(0)
                if attr == "href" and (path == "" or path.endswith("/") or "/#" in path or path.startswith("#")):
                    if "#" in path:
                        base, frag = path.split("#", 1)
                        path = (base + "index.html" if (base == "" or base.endswith("/")) else base) + "#" + frag
                    else:
                        path = path + "index.html"
                return f'{attr}="{pre}{path}'
            html = re.sub(r'(href|src|poster)="/(?!/)([^"]*)', fix, html)
            html = re.sub(r'(srcset)="/', lambda m: f'{m.group(1)}="{pre}', html)
        dest = OUT / meta["slug"] / "index.html" if meta["slug"] not in ("", "404") else OUT / ("index.html" if meta["slug"] == "" else "404.html")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html, encoding="utf-8")
        print("built", dest.relative_to(ROOT))

    today = datetime.date.today().isoformat()
    urls = [m["slug"] for _, m in pages if not m.get("noindex")]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        pr = "1.0" if u == "" else ("0.8" if u.count("/") <= 1 and "policy" not in u and "terms" not in u else "0.6")
        sm.append(f"  <url><loc>{SITE['url']}/{u}{'/' if u else ''}</loc><lastmod>{today}</lastmod><priority>{pr}</priority></url>")
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm), encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {SITE['url']}/sitemap.xml\n", encoding="utf-8")
    print(f"{len(pages)} pages built.")


if __name__ == "__main__":
    build()
