'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, ExternalLink, Share2, PenLine, ScanText, Check, X, Loader2 } from 'lucide-react';
import { setPendingFiles } from '@/lib/app/pending-files';

export interface ScanResult {
  ok: boolean;
  cancelled?: boolean;
  error?: string;
  id?: string;
  name?: string;
  uri?: string;
  pages?: number;
}

interface AndroidBridge {
  scanDocument?: () => void;
  canScan?: () => boolean;
  openUri?: (uri: string, mime: string) => void;
  shareUri?: (uri: string, mime: string, name: string) => void;
}

declare global {
  interface Window {
    PDFCraftAndroid?: AndroidBridge;
    __ddocsScanResult?: (r: ScanResult) => void;
  }
}

const bridge = (): AndroidBridge | undefined => (typeof window === 'undefined' ? undefined : window.PDFCraftAndroid);

/** True se l'app Android offre lo scanner (non nel sito web). */
export function useCanScan(): boolean {
  const [can, setCan] = useState(false);
  useEffect(() => {
    const b = bridge();
    try {
      setCan(!!b?.scanDocument && (b.canScan ? b.canScan() : true));
    } catch {
      setCan(false);
    }
  }, []);
  return can;
}

/**
 * Apre lo scanner di Google (lo stesso di Google Drive) e, a scansione salvata,
 * mostra cosa farne: aprire, condividere, compilare o rendere il testo ricercabile.
 */
export function useScanner(locale: string) {
  const it = locale === 'it';
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    window.__ddocsScanResult = (r) => {
      setBusy(false);
      if (r.cancelled) return;
      setResult(r);
    };
    return () => {
      delete window.__ddocsScanResult;
    };
  }, []);

  const start = useCallback(() => {
    const b = bridge();
    if (!b?.scanDocument) return;
    setResult(null);
    setBusy(true);
    b.scanDocument();
    // Se lo scanner non risponde (es. viene chiuso dal sistema) non restiamo bloccati.
    window.setTimeout(() => setBusy(false), 4000);
  }, []);

  const sendTo = useCallback(
    async (slug: string) => {
      if (!result?.id) return;
      const list: { name: string; type: string; path: string }[] = await (
        await fetch(`/__shared/${result.id}/index.json`)
      ).json();
      const files = await Promise.all(
        list.map(async (f) => {
          const blob = await (await fetch(`/__shared/${result.id}/${f.path}`)).blob();
          return new File([blob], f.name, { type: f.type || 'application/pdf' });
        })
      );
      await setPendingFiles(slug, files);
      setResult(null);
      router.push(`/${locale}/tools/${slug}/`);
    },
    [locale, result, router]
  );

  const sheet = result ? (
    <ScanSheet it={it} result={result} onClose={() => setResult(null)} onRetry={start} onSendTo={sendTo} />
  ) : null;

  return { start, busy, sheet };
}

function ScanSheet({
  it,
  result,
  onClose,
  onRetry,
  onSendTo,
}: {
  it: boolean;
  result: ScanResult;
  onClose: () => void;
  onRetry: () => void;
  onSendTo: (slug: string) => Promise<void>;
}) {
  const [going, setGoing] = useState<string | null>(null);
  const b = bridge();
  const go = (slug: string) => {
    setGoing(slug);
    onSendTo(slug).catch(() => setGoing(null));
  };

  let body: React.ReactNode;
  if (!result.ok) {
    const msg =
      result.error === 'unsupported'
        ? it
          ? 'Questo telefono non supporta lo scanner di Google.'
          : 'This phone does not support the Google scanner.'
        : it
          ? 'Lo scanner usa Google Play services: controlla che siano installati e aggiornati, poi riprova.'
          : 'The scanner uses Google Play services: make sure they are installed and up to date, then retry.';
    body = (
      <>
        <h2 className="text-lg font-bold">{it ? 'Scanner non disponibile' : 'Scanner unavailable'}</h2>
        <p className="mt-1 text-sm text-[hsl(var(--color-muted-foreground))]">{msg}</p>
        {result.error && result.error !== 'unsupported' && (
          <p className="mt-2 break-words text-xs text-[hsl(var(--color-muted-foreground))]">{result.error}</p>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-2xl bg-[hsl(var(--color-primary))] font-semibold text-white"
        >
          {it ? 'Riprova' : 'Retry'}
        </button>
      </>
    );
  } else {
    const pages = result.pages ?? 0;
    const actions: { key: string; icon: React.ReactNode; label: string; onClick: () => void }[] = [
      {
        key: 'open',
        icon: <ExternalLink className="h-6 w-6" />,
        label: it ? 'Apri' : 'Open',
        onClick: () => result.uri && b?.openUri?.(result.uri, 'application/pdf'),
      },
      {
        key: 'share',
        icon: <Share2 className="h-6 w-6" />,
        label: it ? 'Condividi' : 'Share',
        onClick: () => result.uri && b?.shareUri?.(result.uri, 'application/pdf', result.name || 'Scansione.pdf'),
      },
      { key: 'form-filler', icon: <PenLine className="h-6 w-6" />, label: it ? 'Compila' : 'Fill', onClick: () => go('form-filler') },
      { key: 'ocr-pdf', icon: <ScanText className="h-6 w-6" />, label: it ? 'Testo cercabile' : 'Searchable', onClick: () => go('ocr-pdf') },
    ];
    body = (
      <>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <Check className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-tight">{it ? 'Scansione salvata' : 'Scan saved'}</h2>
            <p className="truncate text-sm text-[hsl(var(--color-muted-foreground))]" data-scan-name>
              {result.name}
            </p>
          </div>
        </div>
        <p className="mt-2 text-xs text-[hsl(var(--color-muted-foreground))]">
          {pages > 0 && (it ? `${pages} ${pages === 1 ? 'pagina' : 'pagine'} · ` : `${pages} page${pages === 1 ? '' : 's'} · `)}
          {it ? 'in Download › D. Docs lab' : 'in Download › D. Docs lab'}
        </p>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {actions.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={a.onClick}
              disabled={!!going}
              className="flex flex-col items-center gap-1.5 rounded-2xl py-2 text-xs font-medium active:bg-[hsl(var(--color-muted))] disabled:opacity-50"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[hsl(var(--color-primary)/0.1)] text-[hsl(var(--color-primary))]">
                {going === a.key ? <Loader2 className="h-6 w-6 animate-spin" /> : a.icon}
              </span>
              {a.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[hsl(var(--color-border))] font-semibold"
        >
          <Camera className="h-5 w-5" />
          {it ? 'Nuova scansione' : 'New scan'}
        </button>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black/40" onClick={onClose} data-scan-sheet>
      <div
        className="mt-auto rounded-t-3xl bg-[hsl(var(--color-background))] px-5 pb-8 pt-3 text-[hsl(var(--color-foreground))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label={it ? 'Chiudi' : 'Close'}
            className="flex h-10 w-10 items-center justify-center rounded-full active:bg-[hsl(var(--color-muted))]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {body}
      </div>
    </div>
  );
}
