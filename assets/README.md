# assets/

Bu klasör site medyasını tutar. **Henüz boş** — `index.html` medya yokken
sinematik gradyan + gradyan kartlarla zarifçe çalışır (kırık görünmez).

Gerçek medyayı üretmek için (FAL_KEY gerekir):

```bash
cd ..
export FAL_KEY="..."
node generate-media.mjs        # hero.mp4 + hero-poster.jpg + hotels/h1..h9.jpg
```

Beklenen dosyalar:
- `hero.mp4`        — scroll-driven hero videosu (Kling)
- `hero-poster.jpg` — hero ilk kare / poster (Nano Banana)
- `hotels/h1.jpg … h9.jpg` — otel kartı görselleri (Nano Banana)
