# Runtime checklist (prod)

## Build

- Odtwórz zatwierdzony graf zależności z `package-lock.json`: `npm ci`.
- Utwórz kompletny output publikacyjny: `npm run build`.
- Sprawdź dwanaście stron, haszowane bundle, zasoby i wykluczone ścieżki: `npm run check:vite`.
- Sprawdź produkcyjny manifest, precache i Service Worker: `npm run check:pwa:vite`.
- Sprawdź parity i semantykę wspólnego shellu: `npm run check:html`.
- Sprawdź integralność publicznych treści i destinations: `npm run check:content`.
- Sprawdź tokeny, selektory i kontrast obu motywów: `npm run check:css`.
- Sprawdź routing, indeksowanie, metadane, JSON-LD, sitemapę i robots: `npm run check:seo`.
- Po celowej zmianie UI odtwórz aktualne screenshoty manifestu: `npm run build:pwa-screenshots`.
- Potwierdź, że `dist/` zawiera:
  - wszystkie dokumenty z `ALL_PAGES` w `scripts/site-config.mjs`;
  - dokładnie jeden haszowany bundle CSS i jeden JavaScript w `dist/build/`;
  - wygenerowany `dist/service-worker.js`;
  - `site.webmanifest`, `sitemap.xml`, `robots.txt`, `_redirects` i wymagane katalogi `dist/assets/`;
  - screenshoty manifestu ze ścieżek `MANIFEST_SCREENSHOT_PATHS` w [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs).
- Sprawdź, czy `dist/service-worker.js` nie zawiera placeholderów, a rewizja cache ma postać `<version z package.json>-<12 znaków fingerprintu>`.
- Potwierdź, że `dist/` nie zawiera kanonicznych `css/`, `js/`, `scripts/`, `.vite-public/`, `assets/image-sources/`, lokalnej `.netlify/` ani raportów testowych.
- `npm run check:pwa` sprawdza źródłowy kontrakt PWA na workerze generowanym w pamięci i nie zapisuje plików; jedynym fizycznie generowanym workerem jest `dist/service-worker.js`, sprawdzany przez `npm run check:pwa:vite`.

## Runtime assets

- Otwórz każdy opublikowany dokument z `ALL_PAGES` w `scripts/site-config.mjs` (`index.html`, `services.html`, `packages.html`, `materials.html`, `progress.html`, `contact.html`, `404.html`, `offline.html`, `thank-you.html`, `privacy.html`, `terms.html`, `cookies.html`) z serwera obsługującego `dist/` i w DevTools → Network upewnij się, że:
  - dokument ładuje dokładnie jeden haszowany CSS i jeden moduł JavaScript z `/build/`; aktualne ścieżki należy odkrywać z outputu Vite, bez hardkodowania hashy;
  - nie ma requestów do kanonicznych `/css/`, `/js/` ani wycofanego `/assets/build/`;
  - współdzielone logo z `SITE.brandLogo.path` w [`scripts/site-config.mjs`](../scripts/site-config.mjs) zwraca HTTP 200 z MIME `image/svg+xml` i jest pobierane tylko raz mimo użycia w headerze i footerze;
  - fonty z `FONT_PATHS` w [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs) ładują się jako `font/woff2`, bez odpowiedzi 404, duplikatów i zewnętrznych requestów; żaden plik z `/assets/fonts/` spoza `FONT_PATHS` nie jest requestowany, a jedyny preload wskazuje `SITE.headingFont.path` z [`scripts/site-config.mjs`](../scripts/site-config.mjs);
  - manifest, obrazy, ikony i pozostałe zasoby z finalnego grafu zwracają właściwe statusy i MIME;
  - konsola nie zawiera błędów modułów ani błędów ładowania zasobów.

## Lokalny development

- Uruchom `npm run dev`; polecenie składa HTML, przygotowuje `.vite-public/` i startuje serwer Vite wyłącznie na `http://localhost:5173/`.
- Potwierdź, że przypięty port (`strictPort`) zgłasza zajęty port błędem zamiast cichej zmiany adresu, a serwer pozostaje w foreground i zatrzymuje się po `Ctrl+C`.
- Potwierdź, że serwowany jest kanoniczny root projektu, a nie `dist/`, oraz że nieznana ścieżka pozostaje prawdziwym `404` bez fallbacku SPA.
- Zmień zwykłe źródło CSS/JS i potwierdź aktualizację w przeglądarce. Następnie zmień zależność assemblera (`scripts/shared-shell.mjs`, konfigurację strony, renderer lub kanoniczne dane) i potwierdź, że `npm run build:html` kończy się przed przeładowaniem.
- Wymuś błąd assemblera wyłącznie w kontrolowanej lokalnej próbie: konsola serwera ma pokazać błąd, poprzedni wygenerowany HTML ma pozostać nienaruszony, a kolejna poprawna zmiana ma przywrócić workflow. Nie zostawiaj uszkodzonych źródeł.
- Na porcie `5173` potwierdź wyrejestrowanie wyłącznie `/service-worker.js` oraz usunięcie wyłącznie cache `lauren-english-v*`; obce rejestracje i cache muszą pozostać.

## Responsive smoke test

- Sprawdź wszystkie opublikowane dokumenty z `ALL_PAGES` przy szerokości desktopowej i mobilnej.
- Potwierdź, że przy szerokościach 320, 390, 768, 1024 i 1440 px nagłówki Literata z polskimi znakami nie powodują nowych przesunięć, nakładania treści ani poziomego overflow.

## Project Disclosure

- Na stronach ze wspólną stopką sprawdź, czy pod logo i nazwą marki znajduje się jeden akapit z tym samym komunikatem co w dialogu. Potwierdź jego czytelność na desktopie i telefonie w jasnym i ciemnym motywie oraz po zamknięciu dialogu.
- W świeżym kontekście przeglądarki potwierdź otwarcie dialogu „Informacja o projekcie” na trasach z `PROJECT_DISCLOSURE.eligiblePaths` w [`scripts/site-config.mjs`](../scripts/site-config.mjs), także pod `/` jako aliasem `/index.html`. Na trasach z `UTILITY_PAGES` dialog ma pozostać zamknięty również bez zapisanego potwierdzenia.
- Na desktopie i urządzeniu mobilnym potwierdź, że modal ma dostępną nazwę i opis oraz odnośniki do polityki prywatności, regulaminu i kontaktu. Po otwarciu fokus ma trafić na „Przejdź do strony”, a `Tab` i `Shift+Tab` mają pozostawać w obrębie dialogu. Sprawdź blokadę przewijania strony w tle oraz to, że `Escape` i kliknięcie tła nie zamykają dialogu.
- Wybierz „Przejdź do strony” i potwierdź zamknięcie dialogu, odblokowanie przewijania oraz zapis wartości `2` pod kluczem `laurenEnglishProjectDisclosure` w `localStorage`. Sprawdź, że dialog pozostaje zamknięty po odświeżeniu i po przejściu na inną objętą nim trasę w tym samym originie. Usuń wpis lub ustaw starszą wersję i potwierdź ponowne otwarcie dialogu na objętej nim trasie.
- W świeżym kontekście z niedostępnym `localStorage` sprawdź, czy dialog nadal się otwiera, a przycisk go zamyka i przywraca przewijanie strony. Po odświeżeniu dialog może pojawić się ponownie, ponieważ potwierdzenie nie zostało zapisane trwale.

## Playwright E2E

- Odtwórz zatwierdzony graf zależności z `package-lock.json`: `npm ci`.
- Zainstaluj Chromium: `npx playwright install chromium`.
- Uruchom pełny zestaw przez `npm run test:e2e`; współdzielony serwer Playwrighta wykona `npm run build` i poda wyłącznie `dist/` przez Vite preview na porcie `4173`.
- W razie potrzeby uruchom osobno `npm run test:e2e:smoke`, `npm run test:e2e:interactions`, `npm run test:e2e:theme` lub `npm run test:e2e:responsive`; mapowania muszą pozostać zgodne z `package.json`.
- Routing i metadane uruchom przez `npm run test:e2e:seo`; trasy z `INDEXABLE_PAGES` i wymagane zasoby muszą zwracać `200`, a nieznane ścieżki prawdziwy HTTP `404` bez fallbacku SPA.
- Testy dialogu uruchom przez `npm run test:e2e -- tests/e2e/project-disclosure.spec.mjs`. Ten zestaw zaczyna z pustym stanem, a domyślna konfiguracja Playwright zapisuje potwierdzenie bieżącej wersji przed uruchomieniem testu.
- Lifecycle i offline uruchom przez `npm run test:e2e:pwa`; izolowany kontrakt Vite PWA pozostaje dostępny jako `npm run test:e2e:pwa:vite` na porcie `4274`. Oba zestawy jawnie włączają Service Workery.
- Widoki bazowe to Chromium desktop `1440 × 900` oraz mobile `390 × 844`; responsive suite dodatkowo sprawdza szerokości 320, 768 i 1024 px.
- Raport HTML otwórz przez `npm run test:e2e:report`; lokalne `playwright-report/`, `test-results/` i `blob-report/` pozostają poza Git.
- Zwykłe E2E używa izolowanych kontekstów i blokuje Service Workery, aby nie korzystać ze starego cache ani zapisanego stanu; tylko zakres PWA przełącza `serviceWorkers` na `allow`.

## SEO i routing

- Potwierdź origin `https://ds-education-pr01-laurenenglish.netlify.app` w `scripts/site-config.mjs`.
- Potwierdź, że canonical i `og:url` są identyczne na wszystkich sześciu stronach z `INDEXABLE_PAGES`: `index.html`, `services.html`, `packages.html`, `materials.html`, `progress.html` i `contact.html`.
- Potwierdź kanoniczny raster `assets/og/og.png` (`image/png`, `1200 × 630`) oraz odpowiedź HTTP `200`.
- Potwierdź `noindex, nofollow` i brak canonical na wszystkich dokumentach z `UTILITY_PAGES`: `404.html`, `offline.html`, `thank-you.html`, `privacy.html`, `terms.html` i `cookies.html`.
- Sprawdź spójność opisów z treścią każdej strony, w tym przykładowy charakter oferty, lokalny dziennik i kontakt z autorem. Potwierdź zgodność tytułu dokumentu potwierdzenia z jego głównym nagłówkiem.
- Potwierdź, że `sitemap.xml` zawiera wyłącznie sześć tras z `INDEXABLE_PAGES`, bez niezweryfikowanych `lastmod`.
- Potwierdź pojedynczy wpis `Sitemap:` w `robots.txt`. W `dist/_redirects` sprawdź siedem reguł HTTP 301 dla dawnych polskich adresów, rewrite HTTP 200 z `/thank-you` na `/thank-you.html` i brak reguł catch-all.

## Service Worker i offline

- `npm run build:sw:vite`, wywoływane przez `npm run build`, generuje `dist/service-worker.js` dopiero po odkryciu finalnych assetów w `dist/build/`. Precache musi dokładnie łączyć `PUBLISHED_DOCUMENT_PATHS`, odkryte haszowane assety runtime i `STATIC_PRECACHE_PATHS`, bez ścieżek źródłowych lub developerskich.
- Oczekuj jednego bieżącego cache `lauren-english-v<version>-<fingerprint>`. Identyczne wejścia nie zmieniają rewizji; zmiana szablonu, konfiguracji lub treści precache zmienia fingerprint.
- Instalacja jest atomowa z perspektywy aktywnego workera: `skipWaiting` następuje dopiero po pełnym precache, a błąd usuwa niekompletny nowy cache. Aktywacja przejmuje klientów i usuwa wyłącznie starsze cache zaczynające się od `lauren-english-v`; inne cache originu muszą pozostać.
- Online wszystkie trasy z `PUBLISHED_DOCUMENT_PATHS`, wyprowadzone z `ALL_PAGES`, działają network-first. Tylko pełna, nieprzekierowana odpowiedź HTML `200` znanej trasy może odświeżyć jej wpis. Nieznana trasa online pozostaje realnym `404` i nie jest zapisywana.
- Offline każdy znany opublikowany dokument korzysta ze swojej kopii precache. Inna nawigacja pokazuje `offline.html`; nie używaj homepage jako fallbacku.
- Statyczne cache-first dotyczy jawnych assetów finalnego precache: haszowanych bundli Vite oraz `STATIC_PRECACHE_PATHS` z [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs), obejmujących m.in. lokalne fonty, ikony instalacyjne i skrótów, współdzielone logo oraz wszystkich kandydatów obrazów treści z `CONTENT_IMAGE_PATHS` w [`scripts/image-config.mjs`](../scripts/image-config.mjs). Screenshoty manifestu, kanoniczne `/css/` i `/js/`, `.vite-public/`, `assets/image-sources/` i wycofane `assets/build/` nie są precachowane. Zapisywane są tylko same-origin żądania `GET` HTTP(S) z pełną odpowiedzią `200`; query string jest normalizowany do jednej ścieżki. Nie zapisuj `206`, 4xx/5xx, redirectów, opaque, cross-origin ani innych metod.

## Manifest i krytyczne zasoby

- `/site.webmanifest` musi zwrócić `application/manifest+json` i odpowiadać źródłowemu [`site.webmanifest`](../site.webmanifest). Wymagane pola, skróty, ikony instalacyjne i screenshoty definiują ten plik oraz `MANIFEST_ICON_PATHS`, `SHORTCUT_ICON_PATHS` i `MANIFEST_SCREENSHOT_PATHS` w [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs); ich zgodność sprawdzają `npm run check:pwa` dla źródeł i `npm run check:pwa:vite` dla `dist/`. Wszystkie trasy skrótów i assety manifestu muszą zwracać `200`, a rozmiary i MIME muszą odpowiadać deklaracjom.
- Nie deklaruj `maskable`, dopóki osobna ikona nie ma zweryfikowanej strefy bezpiecznej.
- Kontrakt hero strony głównej definiuje wpis `homepage-hero` w `CONTENT_IMAGE_ASSETS` ([`scripts/image-config.mjs`](../scripts/image-config.mjs)): fallback JPEG, szerokości kandydatów, `sizes` i proporcje. `npm run check:pwa` bez zapisu sprawdza zgodność markupu `<picture>` z rejestrem (kolejność źródeł z `MODERN_IMAGE_FORMATS`, `srcset`, `sizes`, wymiary, `loading="eager"`, `fetchpriority="high"`) oraz pliki i budżety obrazów; workflow obrazów opisuje README w sekcji [Obrazy](../README.md#obrazy).
- Na serwerze obsługującym `dist/` sprawdź hero przy szerokości desktopowej i mobilnej w DevTools → Network: przeglądarka pobiera dokładnie jeden kandydat z zestawu `homepage-hero` (por. `currentSrc` obrazu), w pierwszym obsługiwanym formacie z `<picture>` i w szerokości dopasowanej do viewportu, bez pobierania pozostałych kandydatów. Request ma wysoki priorytet i nie jest odroczony, a załadowanie obrazu nie powoduje przesunięcia layoutu.
- Liczba requestów oraz rozmiary transferu fontów i wybranego kandydata hero muszą mieścić się w `CRITICAL_ASSET_BUDGET` w [`scripts/pwa-config.mjs`](../scripts/pwa-config.mjs). Produkcyjny request graph musi zawierać jeden haszowany CSS i jeden JavaScript z `/build/`, bez requestów do `/css/`, `/js/`, `assets/build/`, zewnętrznych fontów lub duplikatów.

## Netlify

- Potwierdź, że rootowy [`netlify.toml`](../netlify.toml) definiuje komendę buildu i katalog publikacji zgodnie z sekcją [Wdrożenie](../README.md#wdrożenie) w README i nie duplikuje reguł z `_redirects`.
- Publikuj wyłącznie zgodnie z modelem wdrożenia z sekcji [Wdrożenie](../README.md#wdrożenie) w README. Zakres automatycznej weryfikacji opisuje sekcja [Ciągła integracja](../README.md#ciągła-integracja), a jej kroki definiuje [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
- `.netlify/` pozostaje lokalne i ignorowane; nie zapisuj w śledzonej konfiguracji identyfikatorów witryny, tokenów, credentials ani metadanych linkowania.
- Przed publikacją potwierdź kompletność `dist/` według sekcji [Build](#build), w tym pozytywne wyniki `npm run check:vite` i `npm run check:pwa:vite`.
- Potwierdź, że `dist/contact.html` zachowuje `data-netlify="true"`, honeypot `bot-field`, ukryte `form-name` i action `/thank-you.html`.
- Nie publikuj rootowych źródeł, `.vite-public/`, `assets/image-sources/`, lokalnej konfiguracji, testów ani raportów przeglądarkowych.

## Manualna kontrola po wdrożeniu

- W bezpiecznym kontekście HTTPS otwórz DevTools → Application → Service Workers i potwierdź aktywny `/service-worker.js`, właściwy scope `/` oraz kontrolę strony po odświeżeniu.
- Kliknij **Update**, odśwież i potwierdź, że po aktywacji pozostaje jeden cache `lauren-english-v*`; cache o innej nazwie testowej nie może zostać usunięty.
- Przy połączeniu online potwierdź `200` wszystkich tras z `PUBLISHED_DOCUMENT_PATHS` i prawdziwy `404` dla nieznanej trasy. Sprawdź siedem przekierowań HTTP 301 i rewrite HTTP 200 dla `/thank-you`. Następnie włącz Offline i sprawdź opublikowane dokumenty oraz osobny fallback nieznanej trasy.
- W Network potwierdź jeden haszowany CSS i JavaScript z `/build/`, budżety z `CRITICAL_ASSET_BUDGET`, fonty wyłącznie z `FONT_PATHS`, brak requestów `/css/`, `/js/` i `/assets/build/` oraz brak błędów konsoli, strony i zasobów.
- Nie deklaruj zweryfikowanego browser install prompt na podstawie samych testów localhost; lokalnie potwierdzane są manifest, ikony, bezpieczny kontekst, rejestracja, aktywacja, kontrola i cache.
