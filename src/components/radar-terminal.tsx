import { useState, type ReactNode } from "react";
import { Code2, Radar, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Presentation only: never executes the displayed scan or consumes quota. */
export function RadarTerminal({ editorOnly = false }: { editorOnly?: boolean }) {
  const { lang } = useI18n();
  const tr = lang === "tr";
  const [replay, setReplay] = useState(0);
  const lines: ReactNode[] = [
    <span className="terminal-comment">// ClyWebb Gerçek Zamanlı AI Radarı</span>,
    <><span className="terminal-keyword">const</span> results = <span className="terminal-keyword">await</span> <span className="terminal-function">clywebb.radar.scan</span>({"{"}</>,
    <>  <span className="terminal-property">region</span>: <span className="terminal-string">"İstanbul / Kadıköy"</span>,</>,
    <>  <span className="terminal-property">radius</span>: <span className="terminal-string">"2km"</span>,</>,
    <>  <span className="terminal-property">target</span>: [<span className="terminal-string">{tr ? '"Eksik Web Sitesi"' : '"No Website"'}</span>,</>,
    <>           <span className="terminal-string">{tr ? '"Düşük Google Puanı"' : '"Low Google Rating"'}</span>]</>,
    <>{"});"}</>,
    <span className="terminal-output">// &gt; 48 potansiyel müşteri adayı tespit edildi [AI Skoru: 96]</span>,
  ];

  return (
    <section aria-label={tr ? "ClyWebb radar vitrini" : "ClyWebb radar showcase"} className={editorOnly ? "radar-showcase radar-showcase-editor min-w-0" : "radar-showcase grid min-w-0 gap-6 rounded-2xl p-5 sm:p-6 xl:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] xl:items-center"}>
      {!editorOnly && <div className="min-w-0">
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
          <Radar className="h-4 w-4" aria-hidden="true" /> ClyWebb AI Radar
        </div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {tr ? "Doğru işletme. Yeni fırsatlar." : "The right businesses. New opportunities."}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {tr ? "Bölgenizdeki işletmeleri keşfedin, dijital ihtiyaçlarını görün ve bir sonraki müşterinizi bulun." : "Discover nearby businesses, explore their digital needs and find your next customer."}
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          {tr ? "Örnek gösterim · Gerçek tarama başlatmaz, paket hakkı kullanmaz." : "Illustrative demo · Does not run a scan or use your quota."}
        </p>
      </div>}
      <div key={replay} className="radar-terminal terminal-storm relative min-w-0 overflow-hidden rounded-xl" data-testid="terminal-animation" data-replay={replay}>
        <div className="terminal-bar flex items-center gap-3 px-4 py-3">
          <div aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="terminal-dot terminal-dot-close" />
            <span className="terminal-dot terminal-dot-minimize" />
            <span className="terminal-dot terminal-dot-expand" />
          </div>
          <span className="flex min-w-0 items-center gap-2 font-mono text-xs">
            <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> radar-scanner.ts
          </span>
        </div>
        <div className="terminal-code px-3 py-5 sm:px-4">
          <code className="block font-mono text-[11px] leading-6 sm:text-xs">
            {lines.map((line, index) => (
              <span className="terminal-line grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3" key={index} style={{ animationDelay: `${index * 80}ms` }}>
                <span aria-hidden="true" className="terminal-number select-none text-right">{index + 1}</span>
                <span className="min-w-0 whitespace-pre-wrap break-words">{line}</span>
              </span>
            ))}
          </code>
        </div>
        <div className="terminal-bar flex items-center justify-between gap-3 px-4 py-2 font-mono text-[10px]">
          <span>TypeScript</span>
          <button type="button" onClick={() => setReplay(value => value + 1)} className="terminal-replay inline-flex items-center gap-1.5 rounded px-2 py-1" aria-label={tr ? "Sessiz animasyonu tekrar oynat" : "Replay silent animation"}>
            <RotateCcw className="h-3 w-3" aria-hidden="true" />{tr ? "Örneği oynat" : "Replay demo"}
          </button>
        </div>
      </div>
    </section>
  );
}