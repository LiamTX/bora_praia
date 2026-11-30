"use client";

import { Clock3, MapPin, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { product } from "@/config/product";
import { useRecentBeaches } from "@/features/beaches/hooks/use-recent-beaches";
import { popularBeaches, searchBeaches, type SearchResult } from "@/features/beaches/lib/search";
import { cn } from "@/lib/utils";
import type { Beach } from "@/types/api";

export function BeachSearch({ beaches, error }: { beaches: Beach[]; error?: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { recentBeaches, addRecent } = useRecentBeaches(beaches);

  const recentResults = useMemo<SearchResult[]>(
    () =>
      recentBeaches.map((beach) => ({
        type: "beach",
        id: `beach-${beach.slug}`,
        label: beach.nome,
        beach,
      })),
    [recentBeaches],
  );
  const popularResults = useMemo<SearchResult[]>(
    () =>
      popularBeaches(beaches, product.popularSlugs, 6)
        .filter((beach) => !recentBeaches.some((recent) => recent.slug === beach.slug))
        .map((beach) => ({
          type: "beach",
          id: `beach-${beach.slug}`,
          label: beach.nome,
          beach,
        })),
    [beaches, recentBeaches],
  );
  const searchResults = useMemo(() => searchBeaches(beaches, query), [beaches, query]);
  const results = query.trim() ? searchResults : [...recentResults, ...popularResults];

  useEffect(() => {
    if (!open || mobile) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !formRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [mobile, open]);

  useEffect(() => {
    if (!open || !mobile) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => dialogInputRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [mobile, open]);

  useEffect(() => {
    const handlePopState = () => {
      setOpen(false);
      setMobile(false);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function updateQuery(value: string) {
    setQuery(value);
    setActiveIndex(0);
  }

  function openSearch() {
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    setMobile(isMobile);
    setOpen(true);
    if (isMobile && !window.history.state?.praiaCertaSearch) {
      window.history.pushState(
        { ...(window.history.state ?? {}), praiaCertaSearch: true },
        "",
        window.location.href,
      );
    }
  }

  function closeSearch(useHistory = true) {
    const shouldGoBack = useHistory && mobile && window.history.state?.praiaCertaSearch;
    setOpen(false);
    setMobile(false);
    if (shouldGoBack) window.history.back();
  }

  function selectResult(result: SearchResult) {
    if (result.type === "region") {
      updateQuery(result.region);
      setActiveIndex(0);
      return;
    }
    addRecent(result.beach);
    setOpen(false);
    setMobile(false);
    if (window.history.state?.praiaCertaSearch) {
      window.history.replaceState(
        { ...window.history.state, praiaCertaSearch: false },
        "",
        window.location.href,
      );
    }
    router.push(`/praias/${result.beach.slug}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) openSearch();
      setActiveIndex((current) => (results.length ? (current + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (results.length ? (current - 1 + results.length) % results.length : 0));
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    } else if (event.key === "Enter" && open && results[activeIndex]) {
      event.preventDefault();
      selectResult(results[activeIndex]);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!open) {
      openSearch();
      return;
    }
    const result = results[activeIndex] ?? results[0];
    if (result) selectResult(result);
  }

  function renderResults(idPrefix: string) {
    if (error) {
      return (
        <div role="alert" className="px-4 py-5 text-sm leading-6 text-negative">
          <p className="font-semibold">Não foi possível carregar o catálogo.</p>
          <p className="mt-1">{error}</p>
          <button
            type="button"
            className="mt-3 min-h-11 font-semibold text-brand underline underline-offset-4"
            onClick={() => router.refresh()}
          >
            Tentar novamente
          </button>
        </div>
      );
    }

    if (!results.length) {
      return (
        <div className="px-4 py-7 text-center" role="status">
          <p className="font-semibold text-brand">Nenhuma praia encontrada</p>
          <p className="mt-1 text-sm leading-6 text-secondary-text">
            Tente outro nome, município ou região da Grande Florianópolis.
          </p>
        </div>
      );
    }

    return (
      <div role="listbox" aria-label="Resultados da busca" className="p-2">
        {results.map((result, index) => {
          const isActive = index === activeIndex;
          const showRecentHeading = !query.trim() && index === 0 && recentResults.length > 0;
          const showPopularHeading = !query.trim() && index === recentResults.length;
          return (
            <div key={result.id}>
              {showRecentHeading ? (
                <p className="flex items-center gap-2 px-3 pb-1 pt-2 text-xs font-semibold text-secondary-text">
                  <Clock3 className="size-4" aria-hidden="true" /> Buscas recentes
                </p>
              ) : null}
              {showPopularHeading ? (
                <p className="px-3 pb-1 pt-2 text-xs font-semibold text-secondary-text">
                  {query.trim() ? "Praias e regiões" : "Praias populares"}
                </p>
              ) : null}
              <button
                id={`${idPrefix}-${index}`}
                type="button"
                role="option"
                aria-selected={isActive}
                className={cn(
                  "flex min-h-[64px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring",
                  isActive && "bg-muted",
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectResult(result)}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-brand">
                  {result.type === "beach" ? (
                    <Search className="size-4" aria-hidden="true" />
                  ) : (
                    <MapPin className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-brand">{result.label}</span>
                  <span className="mt-0.5 block truncate text-sm text-secondary-text">
                    {result.type === "beach"
                      ? [result.beach.municipio, result.beach.regiao].filter(Boolean).join(" · ")
                      : `Região · ${result.count} ${result.count === 1 ? "local" : "locais"}`}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  const comboboxProps = {
    role: "combobox",
    "aria-autocomplete": "list" as const,
    "aria-expanded": open,
    "aria-controls": "beach-search-results",
    "aria-activedescendant": open && results[activeIndex] ? `desktop-option-${activeIndex}` : undefined,
  };

  return (
    <>
      <form ref={formRef} onSubmit={submit} className="relative" role="search">
        <div className="rounded-[28px] border border-border bg-muted p-2 transition focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/15 sm:rounded-full sm:p-2">
          <div className="flex min-h-12 items-center gap-3 px-3 sm:pl-4">
            <Search className="size-5 shrink-0 text-brand" aria-hidden="true" />
            <label htmlFor="beach-search" className="sr-only">
              Busque por praia, município ou região
            </label>
            <input
              id="beach-search"
              name="praia"
              type="search"
              autoComplete="off"
              placeholder="Busque por praia, município ou região"
              value={query}
              {...comboboxProps}
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-secondary-text sm:text-sm"
              onFocus={(event) => {
                if (window.matchMedia("(max-width: 639px)").matches) event.currentTarget.blur();
                openSearch();
              }}
              onClick={openSearch}
              onChange={(event) => {
                updateQuery(event.target.value);
                if (!open) openSearch();
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full sm:absolute sm:right-2 sm:top-2 sm:mt-0 sm:w-auto"
            disabled={Boolean(query.trim()) && !results.length}
          >
            <Search aria-hidden="true" />
            Buscar
          </Button>
        </div>
        {open && !mobile ? (
          <div
            id="beach-search-results"
            className="absolute inset-x-0 top-[calc(100%+8px)] z-40 max-h-[min(60vh,480px)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white shadow-[0_12px_36px_rgba(0,43,18,0.10)]"
          >
            {renderResults("desktop-option")}
          </div>
        ) : null}
      </form>

      <dialog
        ref={dialogRef}
        aria-label="Buscar praias"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-foreground sm:hidden"
        onCancel={(event) => {
          event.preventDefault();
          closeSearch();
        }}
      >
        {mobile && open ? (
        <div className="flex h-full flex-col pt-[env(safe-area-inset-top)]">
          <form onSubmit={submit} className="border-b border-border p-4" role="search">
            <div className="flex items-center gap-2">
              <div className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-border bg-muted px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/15">
                <Search className="size-5 shrink-0 text-brand" aria-hidden="true" />
                <label htmlFor="mobile-beach-search" className="sr-only">
                  Busque por praia, município ou região
                </label>
                <input
                  ref={dialogInputRef}
                  id="mobile-beach-search"
                  type="search"
                  autoComplete="off"
                  placeholder="Praia, município ou região"
                  value={query}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded="true"
                  aria-controls="mobile-beach-search-results"
                  aria-activedescendant={results[activeIndex] ? `mobile-option-${activeIndex}` : undefined}
                  className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-secondary-text"
                  onChange={(event) => updateQuery(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Fechar busca"
                onClick={() => closeSearch()}
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>
            <Button
              type="submit"
              className="mt-3 w-full"
              disabled={Boolean(query.trim()) && !results.length}
            >
              Buscar
            </Button>
          </form>
          <div id="mobile-beach-search-results" className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
            {renderResults("mobile-option")}
          </div>
        </div>
        ) : null}
      </dialog>
    </>
  );
}
