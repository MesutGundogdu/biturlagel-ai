# BirTurlaGel — `an I'GO MİCE & TRAVEL company`

Apple-grade, ortalanmış, business/otomasyon estetiğinde AI otel eşleştirme sitesi.
**Scroll-driven hero videosu** (kaydırdıkça pürüzsüz ilerler) + okunabilirlik maskesi.
Tek dosya statik site (`index.html`) + Netlify Function ile gerçek Claude.

> Eski sürümler ayrı kalır: `birturlagel-demo`, `birturlagel-ai`. Bu yeni link: **biturlagel**.

## Yapı
```
index.html            Apple-grade tek sayfa (tasarım + JS + yerel eşleştirme motoru)
generate-media.mjs    fal.ai ile tüm görselleri/videoyu üretir (Nano Banana + Kling)
assets/               hero.mp4, hero-poster.jpg, hotels/h1..h9.jpg (generate-media üretir)
netlify/functions/    match.mjs — gerçek Claude (ANTHROPIC_API_KEY varsa)
netlify.toml          publish=. , functions, /api/match yönlendirmesi
```

## 1. Medyayı üret (fal.ai)
```bash
export FAL_KEY="..."          # https://fal.ai/dashboard/keys
node generate-media.mjs       # hero + 9 otel görseli; assets/ altına yazar
```
Medya yoksa site yine zarif çalışır (sinematik gradyan fallback).

## 2. Yerelde çalıştır
```bash
npm install
npx netlify dev               # /api/match dahil
# veya sadece statik önizleme:
python3 -m http.server 8080
```

## 3. GitHub + Netlify deploy (yeni link)
```bash
git init && git add . && git commit -m "biturlagel — Apple-grade AI eşleştirme"
gh repo create MesutGundogdu/biturlagel --public --source=. --push

# Netlify (yeni site):
npm install
netlify deploy --prod --dir=.
# Site adı: biturlagel  → https://biturlagel.netlify.app
```

## Ortam değişkenleri (Netlify → Site settings → Environment)
- `ANTHROPIC_API_KEY` — gerçek Claude eşleştirmesi için (yoksa yerel motor devrede).

## Marka
**BirTurlaGel · an I'GO MİCE & TRAVEL company** — üst marka **I'GO MİCE & TRAVEL** hero, ekosistem şeridi ve footer'da vurgulu.
İçerik kuralı: aile dostu · alkolsüz · sessiz öncelikli.
