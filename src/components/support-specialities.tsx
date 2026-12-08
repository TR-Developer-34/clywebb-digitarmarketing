import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { listSupportSpecialities, assignSupportSpeciality } from '@/lib/support-specialities.functions';
import { SUPPORT_CATEGORIES, supportCategoryLabel } from '@/lib/support-categories';
import { toast } from 'sonner';
export function SupportSpecialities() {
 const load = useServerFn(listSupportSpecialities);
 const save = useServerFn(assignSupportSpeciality);
 const qc = useQueryClient();
 const query = useQuery({ queryKey: ['support-specialities'], queryFn: () => load() });
 const mutation = useMutation({ mutationFn: save, onSuccess: () => { void qc.invalidateQueries({ queryKey: ['support-specialities'] }); toast.success('Çözüm alanı kaydedildi.'); }, onError: () => toast.error('Alan atanamadı.') });
 return <section className="mb-5 rounded-2xl border border-border bg-card p-5">
 <h2 className="text-sm font-semibold">Çözüm moderatörleri ve destek alanları</h2>
 <p className="mt-1 text-xs text-muted-foreground">Ana alanınızın bildirimlerini alırsınız. Gerektiğinde diğer başlıklardaki sohbetlere de yardım edebilirsiniz.</p>
 {query.isError && <p className="mt-3 text-xs text-destructive">Görevler alınamadı.</p>}
 {query.isPending && <p className="mt-3 text-xs">Görevler yükleniyor…</p>}
 {query.data?.members.map(m => <div key={m.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 p-3">
 <div><p className="text-sm font-semibold">{m.name}</p><p className="text-xs text-primary">{m.category ? `${supportCategoryLabel(m.category)} · Çözüm moderatörü` : 'Ana alan henüz atanmadı'}</p></div>
 {query.data.admin && <select aria-label={`${m.name} destek alanı`} value={m.category ?? ''} disabled={mutation.isPending} onChange={e => mutation.mutate({ data: { moderatorId: m.id, category: e.target.value } })} className="rounded-lg border border-border bg-background p-2 text-xs"><option value="" disabled>Destek alanı seçin</option>{SUPPORT_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>}
 </div>)}
 {query.data?.admin && !query.data.members.length && <p className="mt-3 text-xs text-muted-foreground">Atanabilecek moderatör hesabı yok.</p>}
 </section>;
}
