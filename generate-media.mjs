#!/usr/bin/env node
// biturlagel — tüm site medyasını fal.ai ile üretir (Nano Banana görsel + Kling video)
// Çıktıyı doğrudan assets/ altına yazar; index.html bu dosyaları otomatik kullanır.
//
//   export FAL_KEY="..."           (https://fal.ai/dashboard/keys)
//   node generate-media.mjs            # her şeyi üret
//   node generate-media.mjs hotels     # sadece otel görselleri
//   node generate-media.mjs hero       # sadece hero görseli + videosu
//
// İçerik kuralı: aile dostu, alkolsüz, aldatıcı olmayan gerçekçi sahneler.

import { writeFile, mkdir } from 'node:fs/promises';
import { fal as falClient } from '@fal-ai/client';

const FAL_KEY = process.env.FAL_KEY;
if (!FAL_KEY) { console.error('\n✗ FAL_KEY tanımlı değil. → export FAL_KEY="..."\n'); process.exit(1); }
falClient.config({ credentials: FAL_KEY });

const QUEUE = 'https://queue.fal.run';
const M = {
  image: 'fal-ai/nano-banana',
  // Geçerli Kling text-to-video modeli (v2.1/standard t2v YOK; doğrulandı).
  // Alternatifler: v1.6/standard (ucuz), v2/master, v2.1/master (en kaliteli).
  i2v:   'fal-ai/kling-video/v1.6/standard/image-to-video',
  t2v:   'fal-ai/kling-video/v2.5-turbo/pro/text-to-video',
};

// Otel kartları: gerçek destinasyon + rüya gibi premium sinematik ışık
const STYLE = 'cinematic travel photography, dreamy premium atmosphere, soft golden-hour light, ' +
  'subtle ethereal glow, gentle mist, refined Apple keynote aesthetic, family-friendly, no alcohol, ' +
  'realistic not deceptive, ultra detailed, 8k';

// Hero: yapay zekâ × seyahat × uzay füzyonu (marka ruhu)
const COSMIC = 'a breathtaking cinematic fusion of artificial intelligence, travel and the cosmos — ' +
  'glowing constellation lines and softly floating luminous particles forming travel routes like a ' +
  'neural network across a deep starry nebula, warm gold and teal tones, ethereal, futuristic yet ' +
  'serene, premium Apple keynote aesthetic, ultra detailed, 8k, no text, no logos';

const HOTELS = [
  ['h1','Mediterranean seaside family resort, private sandy beach, calm turquoise sea, Antalya Side, golden hour'],
  ['h2','restored historic Ottoman mansion in a green village, Cumalıkızık Bursa, stone walls, misty forest'],
  ['h3','minimalist boutique suites overlooking a quiet bay, Bodrum, white architecture, serene'],
  ['h4','mountain plateau lodge among pine trees, Toros highlands, cool fresh air, wide safe garden'],
  ['h5','calm shallow beach family hotel, Çeşme Izmir, kids pool, soft morning light'],
  ['h6','peaceful courtyard hotel near Mevlana, Konya, spiritual calm, reading corner, lanterns'],
  ['h7','wooden bungalows in a green misty valley, Ayder plateau Rize, waterfall nearby'],
  ['h8','cave boutique hotel in Cappadocia Ürgüp, hot air balloons at dawn, private terrace'],
  ['h9','large family resort with indoor pool and kids club, Belek Antalya, bright clean modern'],
];

const HERO_STILL = COSMIC + ', the luminous travel routes descend through golden clouds and open onto ' +
  'a serene dreamlike Turkish coastline resort at sunrise far below, wide cinematic establishing shot';
const HERO_MOTION = 'slow smooth cinematic camera flight: starting among glowing constellations and ' +
  'drifting AI light-particles in a cosmic nebula, gently descending through golden clouds and ' +
  'revealing a serene Turkish coastline resort at sunrise far below; dreamy travel-meets-space ' +
  'atmosphere, subtle particle motion, premium film, no text, no logos';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fal(path, opts = {}) {
  const url = path.startsWith('http') ? path : `${QUEUE}/${path}`;
  const r = await fetch(url, {
    ...opts,
    headers: { Authorization: `Key ${FAL_KEY}`, 'Content-Type': 'application/json', ...opts.headers },
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  if (!r.ok) throw new Error(`fal ${r.status}: ${JSON.stringify(j).slice(0,300)}`);
  return j;
}

async function runModel(model, input) {
  const sub = await fal(model, { method: 'POST', body: JSON.stringify(input) });
  // fal'ın döndürdüğü gerçek URL'leri kullan (Kling gibi çok-uçlu uygulamalarda yol farklı)
  const statusUrl = sub.status_url   || `${QUEUE}/${model}/requests/${sub.request_id}/status`;
  const resultUrl = sub.response_url || `${QUEUE}/${model}/requests/${sub.request_id}`;
  let status = 'IN_QUEUE', t0 = Date.now();
  while (status !== 'COMPLETED') {
    await sleep(2500);
    const s = await fal(statusUrl);
    status = s.status;
    process.stdout.write(`\r     ${status} (${Math.round((Date.now()-t0)/1000)}s)      `);
    if (status === 'FAILED' || status === 'ERROR') throw new Error(JSON.stringify(s));
  }
  process.stdout.write('\r');
  return fal(resultUrl);
}

function firstUrl(res) {
  return res.images?.[0]?.url || res.image?.url || res.video?.url || res.videos?.[0]?.url || null;
}

async function save(url, path) {
  const r = await fetch(url);
  await writeFile(path, Buffer.from(await r.arrayBuffer()));
  console.log(`  ✓ ${path}`);
}

async function genImage(prompt, out, ar = '4:3') {
  const res = await runModel(M.image, { prompt: `${prompt}, ${STYLE}`, aspect_ratio: ar, num_images: 1 });
  const url = firstUrl(res); if (!url) throw new Error('görsel yok: ' + out);
  await save(url, out);
  return url;
}

async function hotels() {
  await mkdir('assets/hotels', { recursive: true });
  console.log('\n→ Otel görselleri (Nano Banana):');
  for (const [id, prompt] of HOTELS) {
    console.log(`  ${id}…`);
    await genImage(prompt, `assets/hotels/${id}.jpg`, '4:3');
  }
}

async function heroPoster() {
  await mkdir('assets', { recursive: true });
  console.log('\n→ Hero görseli (Nano Banana, 16:9):');
  await genImage(HERO_STILL, 'assets/hero-poster.jpg', '16:9');
}

async function heroVideo() {
  await mkdir('assets', { recursive: true });
  console.log('\n→ Hero videosu (Kling text→video):');
  // fal resmi istemcisi: çok-uçlu uygulamada kuyruk yönlendirmesini doğru yapar
  const result = await falClient.subscribe(M.t2v, {
    input: { prompt: HERO_MOTION, duration: '5', aspect_ratio: '16:9' },
    logs: false,
    onQueueUpdate: (u) => { if (u.status) process.stdout.write(`\r     ${u.status}            `); },
  });
  process.stdout.write('\r');
  const url = result?.data?.video?.url || result?.video?.url || firstUrl(result?.data || {});
  if (!url) throw new Error('video yok: ' + JSON.stringify(result).slice(0, 200));
  await save(url, 'assets/hero.mp4');
}

const task = process.argv[2] || 'all';
(async () => {
  if (task === 'all' || task === 'hero' || task === 'poster') await heroPoster();
  if (task === 'all' || task === 'hero' || task === 'video')  await heroVideo();
  if (task === 'all' || task === 'hotels') await hotels();
  console.log('\n✓ bitti — index.html artık gerçek medyayı kullanır.\n');
})().catch(e => { console.error('\n✗', e.message, '\n'); process.exit(1); });
