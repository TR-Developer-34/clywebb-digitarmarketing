import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useI18n } from "@/lib/i18n";
import { ShieldCheck, Mail, FileText, Lock, UserCheck, Globe2 } from "lucide-react";

export const Route = createFileRoute("/kvkk")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/kvkk" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/kvkk" },
      { title: "KVKK & Gizlilik — ClyWebb" },
      { property: "og:title", content: "KVKK & Gizlilik — ClyWebb" },
      { property: "og:description", content: "ClyWebb kişisel veri işleme amaçları ve KVKK kapsamındaki haklarınız." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "ClyWebb KVKK aydınlatma metni, kişisel verilerin işlenmesi ve kullanıcı hakları hakkında bilgi.",
      },
    ],
  }),
  component: KvkkPage,
});

function KvkkPage() {
  const { lang, t } = useI18n();
  const TR = lang === "tr";

  return (
    <DashboardLayout title={t("kvkk.title")} subtitle={t("kvkk.subtitle")}>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
        {/* Main content */}
        <article className="xl:col-span-2 rounded-2xl glass p-6 lg:p-8 space-y-6 text-sm leading-relaxed">
          <header className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary/15 text-primary grid place-items-center shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl lg:text-2xl font-bold">
                {TR
                  ? "Kişisel Verilerin Korunması Kanunu (KVKK)"
                  : "Personal Data Protection Law (KVKK)"}
              </h2>
              <p className="text-muted-foreground mt-1">
                {TR
                  ? "ClyWebb olarak, 6698 sayılı KVKK kapsamında veri sorumlusu sıfatıyla hareket ediyoruz."
                  : "ClyWebb acts as a data controller under Türkiye's Law No. 6698 on the Protection of Personal Data."}
              </p>
            </div>
          </header>

          <Section
            title={TR ? "1. Toplanan Veriler" : "1. Data We Collect"}
            body={
              TR
                ? "Hesap bilgileri (ad, e-posta, şirket), uygulama kullanım verileri, IP adresi, çerez bilgileri ve müşteri ilişkileri kapsamında ilettiğiniz işletme verileri."
                : "Account information (name, email, company), product usage data, IP address, cookie information, and the business records you submit through the platform."
            }
          />
          <Section
            title={TR ? "2. İşleme Amaçları" : "2. Purposes of Processing"}
            body={
              TR
                ? "Hizmetlerin sunulması, güvenliğin sağlanması, yapay zekâ modellerimizin geliştirilmesi, faturalandırma, müşteri destek hizmetleri ve yasal yükümlülüklerin yerine getirilmesi."
                : "Providing the service, ensuring platform security, improving our AI models, billing, customer support, and meeting our legal obligations."
            }
          />
          <Section
            title={TR ? "3. Hukuki Sebepler" : "3. Legal Basis"}
            body={
              TR
                ? "KVKK m.5/2 (c) sözleşmenin kurulması ve ifası, (ç) hukuki yükümlülük, (e) hak tesisi, (f) meşru menfaat ve açık rızanın bulunduğu hallerde m.5/1."
                : "Article 5/2 (c) performance of a contract, (ç) legal obligation, (e) establishment of rights, (f) legitimate interest, and Article 5/1 where explicit consent is given."
            }
          />
          <Section
            title={TR ? "4. Aktarım" : "4. Data Transfer"}
            body={
              TR
                ? "Verileriniz; barındırma, e-posta gönderimi ve analitik amacıyla yurt içi ve yurt dışındaki iş ortaklarımızla, KVKK m.8 ve m.9'a uygun şekilde paylaşılabilir."
                : "Your data may be shared with our hosting, email delivery, and analytics partners domestically and abroad, in compliance with Articles 8 and 9 of the KVKK."
            }
          />
          <Section
            title={TR ? "5. Saklama Süresi" : "5. Retention Period"}
            body={
              TR
                ? "Verileriniz; ilgili mevzuatta öngörülen süre veya işleme amacının gerektirdiği süre kadar saklanır. Sürenin sonunda silinir, yok edilir veya anonim hale getirilir."
                : "Your data is retained for the period required by applicable law or the purpose of processing. It is then deleted, destroyed, or anonymized."
            }
          />
          <Section
            title={TR ? "6. Haklarınız (KVKK m.11)" : "6. Your Rights (Article 11)"}
            list={
              TR
                ? [
                    "İşlenip işlenmediğini öğrenme",
                    "İşlenmişse bilgi talep etme",
                    "Amacına uygun kullanılıp kullanılmadığını öğrenme",
                    "Yurt içi/dışı aktarılan üçüncü kişileri bilme",
                    "Eksik/yanlış işlenmişse düzeltilmesini isteme",
                    "Silinmesini veya yok edilmesini isteme",
                    "Otomatik sistemlerle analiz sonuçlarına itiraz etme",
                    "Zararın giderilmesini talep etme",
                  ]
                : [
                    "Learn whether data is processed",
                    "Request information about processing",
                    "Learn if data is used for its intended purpose",
                    "Know third parties to whom data is transferred",
                    "Request correction of incomplete or inaccurate data",
                    "Request deletion or destruction",
                    "Object to outcomes of automated analyses",
                    "Demand compensation for damages",
                  ]
            }
          />
          <Section
            title={TR ? "7. Başvuru" : "7. Contact for Requests"}
            body={
              TR
                ? "Haklarınızı kullanmak için kvkk@clywebb.com adresine kimliğinizi doğrulayan bir e-posta gönderebilirsiniz. Talepleriniz en geç 30 gün içinde ücretsiz olarak yanıtlanır."
                : "To exercise your rights, email kvkk@clywebb.com with proof of identity. Requests are answered free of charge within 30 days."
            }
          />

          <Section
            title={TR ? "8. E-posta doğrulama ve destek aydınlatması" : "8. Email verification and support notice"}
            body={TR ? "E-posta adresiniz ve doğrulama durumunuz hesap güvenliği için tutulur. Destek başlığınız ve sohbet mesajlarınız sorunun çözümü amacıyla işlenir. Ana alana atanmış çözüm moderatörlerine uygulama içi bildirim gönderilir; gerektiğinde başka moderatörler de yardımcı olabilir. WhatsApp bildirimi etkinleştirildiğinde bildirim başlığı ve sohbet bağlantısı paylaşılır, mesajınızın tamamı bildirimde yer almaz. KVKK talepleriniz kapsamında yetkili ekip hesap bilgilerinizin güncellenmesini ve silinmesini yönetebilir." : "Your email and verification status are used for account security. Support categories and messages are processed to resolve your issue. Assigned specialists receive in-app alerts and other moderators may assist. If WhatsApp alerts are enabled, only the alert title and chat link are shared, not your full message. Authorised staff can manage correction and erasure requests."}
          />

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {TR ? "Son güncelleme: 10 Haziran 2026" : "Last updated: June 10, 2026"}
            </span>
            <a
              href="mailto:kvkk@clywebb.com"
              className="inline-flex items-center gap-1.5 text-primary hover:opacity-80"
            >
              <Mail className="h-3.5 w-3.5" /> kvkk@clywebb.com
            </a>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="space-y-4 lg:space-y-6">
          <div className="rounded-2xl glass p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              {TR ? "Hızlı özet" : "Quick summary"}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <Bullet>{TR ? "Verilerinizi satmıyoruz." : "We never sell your data."}</Bullet>
              <Bullet>
                {TR
                  ? "Yapay zekâ modellerimiz anonimleştirilmiş veriyle eğitilir."
                  : "Our AI models are trained on anonymized data."}
              </Bullet>
              <Bullet>
                {TR
                  ? "Hesabınızı dilediğiniz zaman silebilirsiniz."
                  : "You can delete your account at any time."}
              </Bullet>
              <Bullet>
                {TR
                  ? "Tüm trafik TLS 1.3 ile şifrelenir."
                  : "All traffic is encrypted with TLS 1.3."}
              </Bullet>
            </ul>
          </div>

          <div className="rounded-2xl glass p-5">
            <h3 className="font-semibold mb-3">{TR ? "Sertifikalar" : "Compliance"}</h3>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <Pill icon={<ShieldCheck className="h-4 w-4" />} label="KVKK" />
              <Pill icon={<Lock className="h-4 w-4" />} label="GDPR" />
              <Pill icon={<UserCheck className="h-4 w-4" />} label="ISO 27001" />
              <Pill icon={<Globe2 className="h-4 w-4" />} label="SOC 2" />
              <Pill icon={<Lock className="h-4 w-4" />} label="TLS 1.3" />
              <Pill icon={<ShieldCheck className="h-4 w-4" />} label="VERBİS" />
            </div>
          </div>

          <div className="rounded-2xl p-5 relative overflow-hidden border border-primary/30">
            <div className="absolute inset-0 opacity-70" style={{ background: "var(--gradient-primary)" }} />
            <div className="absolute inset-0 bg-background/40" />
            <div className="relative">
              <h3 className="font-bold text-sm">
                {TR ? "Veri silme talebi" : "Data deletion request"}
              </h3>
              <p className="mt-1 text-xs text-foreground/80">
                {TR
                  ? "Hesabınıza ait tüm verileri 30 gün içinde sileriz."
                  : "We delete all account data within 30 days."}
              </p>
              <a
                href="mailto:kvkk@clywebb.com?subject=KVKK%20Silme%20Talebi"
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-background text-foreground text-xs font-semibold hover:bg-background/90"
              >
                <Mail className="h-3.5 w-3.5" /> {TR ? "Talep gönder" : "Send request"}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}

function Section({ title, body, list }: { title: string; body?: string; list?: string[] }) {
  return (
    <section>
      <h3 className="font-semibold text-base mb-2">{title}</h3>
      {body && <p className="text-muted-foreground">{body}</p>}
      {list && (
        <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-muted-foreground">
          {list.map((i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
              <span>{i}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
      <span>{children}</span>
    </li>
  );
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-white/[0.03] border border-border">
      <span className="text-primary">{icon}</span>
      <span className="font-semibold">{label}</span>
    </div>
  );
}
