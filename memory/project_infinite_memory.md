---
name: Infinite Memory Project
description: Anı saklama sitesi — yıldız evreni arka plan, görseller hücre/yıldız olarak sonsuz uzayda, sağ panel hikaye yazma
type: project
---

Sonsuz evren anı saklama sitesi.

**Why:** Kullanıcıların sevdiği anıları görsel+hikaye çiftleri olarak saklaması için.

**Stack:**
- FE: Next.js 16 + React 19 + Tailwind CSS 4 + TypeScript (`fe/`)
- BE: Strapi 5 + PostgreSQL (`be/admin/`)
- DB: OrbStack PostgreSQL, host=127.0.0.1, port=5432, db=infinite, user=mede

**Strapi:**
- URL: http://localhost:1337
- Content type: `memory` (title, story[richtext], image[media], positionX, positionY)
- Public API permissions set via `src/index.ts` bootstrap

**FE yapısı:**
- `fe/components/StarBackground.tsx` — canvas yıldız animasyonu
- `fe/components/InfiniteCanvas.tsx` — sürüklenebilir sonsuz uzay, memoryleri yıldız olarak gösterir
- `fe/components/StoryPanel.tsx` — sağdan açılan hikaye okuma/yazma paneli
- `fe/components/ImageUploadModal.tsx` — görsel yükleme modali
- `fe/components/FloatingAddButton.tsx` — alt ortada + butonu
- `fe/lib/strapi.ts` — Strapi API client
- `fe/app/page.tsx` — ana sayfa, hepsini bir araya getirir

**How to apply:** Bu projeye her dönüşte FE=fe/, BE=be/admin/ dizinlerini kullan.
