# Adım 1 — Veritabanı güvenlik sertleştirmesi (tek migration)

Yalnızca tek yeni, idempotent migration eklenecek. UI, metinler, route'lar ve uygulama kodu değişmeyecek.

## Dokunulacaklar
- Tablolar: `user_roles` (veri: 1 satır admin), `payment_orders` (policy/grant), `support_threads` (yeni trigger), yeni `rate_limits`
- Fonksiyonlar: `grant_role`, `revoke_role`, `set_user_tier`, `handle_new_user` (CREATE OR REPLACE, imza aynı), yeni `guard_support_thread_update`, yeni `check_rate_limit`
- Dosya: yalnızca yeni migration dosyası

## Sıra (migration içinde)
1. Admin rolü: `mustafaeenesozkaya@gmail.com` hesabına `admin` eklenir (`ON CONFLICT DO NOTHING`), `moderator` korunur. İlk adım.
2. `payment_orders`: `own orders insert` policy kaldırılır; `authenticated`, `anon` için INSERT/UPDATE/DELETE geri alınır. SELECT kalır.
3. `grant_role`/`revoke_role`: mevcut kontroller + `_role='moderator'` ise yalnız admin (`only admin can manage moderators`). Beta eskisi gibi.
4. `set_user_tier`: mevcut kontroller + admin olmayan kendi paketini değiştiremez.
5. `handle_new_user`: e-posta if bloğu kaldırılır, herkese `user`; profil kısmı aynı.
6. `guard_support_thread_update` BEFORE UPDATE trigger: `auth.uid()` NULL veya moderatör/admin ise geçer; aksi halde `user_id`/`assigned_to` değişemez, `status` yalnız `escalated`/`closed` olabilir (değişmiyorsa serbest). EXECUTE PUBLIC/anon/authenticated'dan alınır.
7. `rate_limits (user_id, bucket, window_start, count, PK üçlü)`: RLS açık, anon/authenticated'dan tüm yetkiler alınır, yalnız service_role. `check_rate_limit` SECURITY DEFINER, pencere başına upsert sayaç, ~%1 olasılıkla 1 günden eski kayıtları siler, boolean döner; EXECUTE yalnız service_role. Henüz çağrılmıyor.

## Kod yolu kontrolü (yapıldı)
- **payment_orders istemci insert'i: YOK.** Tek insert `payments.functions.ts` içinde `supabaseAdmin`. Diğerleri yalnız okuma: `account.tsx`, `moderator.tsx`, `support.functions.ts` (getUserOrders), `getLatestOrder`. PayTR/iyzico callback'leri `supabaseAdmin` ile güncelliyor — etkilenmez. Madde 2 uygulanabilir.
- **Ödeme onayı**: `apply_paid_order` / `approve_order` SECURITY DEFINER — etkilenmez.
- **Kullanıcılar sayfası** (`users.tsx` → `auth.tsx` grantRole/revokeRole): moderatör ver/kaldır artık yalnız admin; Mustafa admin olacağından sizin için çalışır, diğer moderatörler hata mesajı görür (mevcut hata toast'ı gösterilir). Beta değişmez.
- **Paket teslimi** (`deliverPackage`, `tier.functions.ts setUserTier`): başka üyeye çalışır; admin olmayan moderatörün kendine teslimi engellenir.
- **ClyBot** (`support.functions.ts`): kullanıcı tarafında `insert` (status varsayılan bot), `last_message_at` güncellemesi, `status: escalated` — hepsi trigger'a uygun. `closeThread`/`moderatorReply` (assigned_to, status moderator) moderatörce çağrılıyor — muaf. Not: `closeThread` sunucuda yetki kontrolü yapmıyor; kullanıcı kendi sohbetini kapatabilir, bu trigger'ca izinli (davranış değişmez).
- **Giriş/kayıt**: `handle_new_user` hâlâ profil + `user` rolü yazar. Mevcut moderatör satırı silinmez. Yeni kayıtta sabit e-postaya otomatik moderatör verilmez (istenen davranış).
- **Moderatör paneli/isModerator**: `user_roles` okuması değişmiyor; Mustafa'da moderator + admin olur.

## Atlanan madde
Yok — beklenmedik bağımlılık bulunmadı.
