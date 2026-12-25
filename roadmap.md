# Roadmap

## Seçilen güvenlik sorunları — 23 Aralık
- [x] Kapalı sohbet, görev erişimi, ödeme referansı ve kayıt yazımı bulgularını doğrula
- [x] Atomik destek geçişleri, sunucu zamanı, güvenli ilk atama ve dar erişim kurallarını uygula
- [x] Seçilen kuralları canlı kullanıcı/moderatör/rol kaldırma testleri ve destek/ödeme/kayıt ekranlarıyla doğrula
- [x] Temel güvenlik kontrolünü tamamla; seçilen bulguları çözüldü olarak güncelle

## Keşfet kredi düzeltmesi
- [x] Doğrula: Keşfet listesi kısaltılmadan tüm işletmelerden kredi kesiliyor
- [x] Gösterilecek işletme seçimini ve iki hak kesintisini tek atomik işlemde eşleştir
- [x] Pro/Pro Plus sınırları, tekrarlar, eşzamanlı istekler, başarısızlık geri alma, standart radar ve yetkili sınırsız kullanımını canlı hesapla doğrula
- [x] Keşfet ekranında Guard engelinin gezinme hakkı kesmediğini doğrula; gerçek Google sonucu kontrolü yerel alan adı kısıtı nedeniyle yapılmadı

## Bekleyen kullanıcı talepleri
- [x] Türkçe/İngilizce seçimine rağmen çevrilmeden kalan arayüz yazılarını düzelt
- [x] Mobil uygulama kapsamı: web ile aynı hesaplar, paketler, radar hakları ve işletme verileri
- [x] Mobil uygulamanın ilk ekranı (örnek verili Bugün ekranı, TR/EN) ve ortak hesap altyapısı
- [ ] Mobilde web hesabıyla giriş, gerçek paket/hak/işletme verileri ve radar taraması — hesap bağlantısı bir sonraki çalışmada kullanılabilir olur
- [ ] Mobil uygulama simgesi

## Email verification
- [x] Configure cly.studio.com.tr managed sending and branded authentication templates
- [ ] Verify DNS and inbox delivery for cly.studio.com.tr before enabling mandatory confirmation; preserve current staff accounts
- [ ] Set up sender domain and code-bearing auth templates, verify delivery, then enable mandatory signup confirmation; preserve current staff accounts
- [x] Replace misleading code UI with actual confirmation-link flow and prevent redundant confirmed-address sends
- [ ] Enable mandatory signup email confirmation after delivery is verified; preserve existing moderator/admin access
- [ ] Custom verification codes — waiting for sender-domain setup and code-bearing auth templates

## Public website
- [x] Refine public wordmark and silent motion; replace repeated member demo with existing quick actions
- [x] Verify public replay, mobile layout, reduced motion and authenticated panel
- [x] Show product introduction, plan limits and member-login/registration links to signed-out visitors; preserve the member panel
- [x] Check desktop/mobile navigation, registration tabs, and audience selection

## Selected security fixes
- [x] Verify selected hidden-business, radar-detail, notification revocation and self-role fixes with ephemeral account and entitlement tests
- [x] Protect consent fields and staff-role lookup; block self-approval of purchases
- [x] Restrict checkout destinations and check local ownership before PayPal requests
- [x] Ignore caller-supplied forwarding addresses in access logs
- [x] Disable unverified manual payment approvals; preserve verified provider fulfilment

## Done
- [x] Remove PRO PLAN label; solid .io badge; Free→Pro / Pro→Pro Plus invitations; intent preloading and staged business list; emerald Pro palette
- [ ] Signed-in Pro upgrade invitation verification — needs an active preview account session
- [x] Radar distance: Free 250 m, Pro 1 km, Pro Plus 2 km; scans Pro 50, Pro Plus 200
- [x] Add-on prices: roam 100₺, views 125₺/250₺; page-by-page logs; live announcements; compact view
- [x] Dark mode open to everyone; Pro gets new Mars theme
- [x] CSV/Excel export Pro Plus only (moderators too)

## Open (next phases)
- [ ] Live radar test in a busy area + map smoothness
- [x] KVKK one-time "Okudum, anladım, onaylıyorum" after signup; block entry without it
- [x] KVKK rights tools in moderator panel (view / correct / delete / export / purpose check)
- [ ] Deep data-purge area (admin + selected moderators only)
- [ ] Roles: audit admin (denetim admini), developer (unlimited package rights), right-click grant by admin
- [ ] Blacklist + permanent account deletion
- [x] Add-on store (/store): free-roam 85₺+, extra scans & business views 50₺+ via iyzico — needs iyzico keys to go live
- [ ] Pro Plus API access (personal API keys + endpoint)
- [ ] Analytics refresh every 6 hours, more useful layout
- [ ] Business area more useful; live opportunity map by package
- [ ] Audit bots + report area; "engineer bots" limited to safe automatic fixes (data, not code)
- [ ] Permanent fix for "connection reset"
- [ ] Morning AI briefing email (yesterday's sales, open support chats) — blocked: needs an email sender domain
- [ ] Free users verify their own email with a code — needs an email sender domain

## Current request
- [x] Add persistent radar credit panel with balance and recent usage
- [x] Charge one credit per newly unlocked business, deduplicate previous unlocks and cap new results by remaining rights
- [x] Verify monthly/package/add-on consumption, concurrent requests, staff exemption and member panel
- [ ] Own-domain verification emails — waiting for sender-domain setup
- [ ] Verified account email in KVKK; disclosure notice
- [ ] Four support categories and admin-managed moderator specialities
- [ ] Primary-category notifications, staff-only conversations, and cross-category handover
- [ ] WhatsApp alerts — waiting for Business connection
- [ ] Enforce package theme selection including saved preferences

- [ ] Moderators can move to another category when needed; primary speciality determines alerts

## Interface and personalisation — current request
- [ ] Show verified-account badges in profile and support conversations without exposing email addresses
- [ ] Persist notification preferences and apply them to the notification centre
- [ ] Rebalance plan/theme presentation; add plan-appropriate dark themes and reduced-motion-aware animation
- [ ] Make ClyBot history readable and reopen conversations from the account page
- [ ] Split analytics into summary, intermediate and detailed views
- [ ] Replace the boxed .io suffix with an integrated wordmark and verify desktop/mobile/reduced-motion UI

## Guard and navy appearance — current request
- [ ] Persist progressive cooldowns for rapid radar, support and checkout actions; enforce before work or credit debit
- [ ] Add admin-only Guard incident reports; preserve role permissions and unlimited staff package rights
- [ ] Show actionable waiting messages and countdowns without automatic retries
- [ ] Lighten navy palette, add touch/keyboard/mouse button glow and silent pausable ambient motion
- [ ] Test concurrent cooldowns, access isolation, visual interactions and reduced motion

## Amber public website — current request
- [x] Apply reference-inspired centred hero, sunset glow and illustrative dashboard only to the public website
- [x] Verify desktop/mobile presentation, motion controls and member-login/registration links; save separately from system logic

## Public presentation refinement — current request
- [x] Enrich the illustrative panel with restrained business-discovery content, without exposing internal methods
- [x] Match login/registration colours and wordmark to the amber public website; preserve sign-in behaviour
- [x] Integrate widths and spacing across the public website; check desktop/mobile, navigation and reduced motion

## Selected security findings — December 16
- [x] Scope old access-log cleanup to the acting account and verify isolation
- [x] Keep hidden/deleted catalogue entries out of browser assets and nonstaff responses
- [x] Bind iyzico return tokens to pending local orders before provider requests
- [x] Neutralize spreadsheet formulas in business exports and verify downloads

## Web akış incelemesi — 25 Aralık
- [x] Ziyaretçi ve üye ekranlarını masaüstü/telefon boyutunda gözden geçir
- [x] Telefonda bildirim kutusu taşması, profil başlığı ve analitik kart başlıkları
- [x] Pro serbest gezinme sayısını uygulanan 8 değerine eşitle; yükseltme düğmesi metni
- [x] Sayfa adresleri ve site haritasını clywebio.dev alan adına çevir; bu alan adından ödeme başlatmaya izin ver
- [ ] Yayındaki radar haritası ve gerçek ödeme oturum açılarak denenmedi
