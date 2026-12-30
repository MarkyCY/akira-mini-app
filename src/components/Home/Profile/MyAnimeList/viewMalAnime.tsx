import { useEffect, useRef, useState } from "react";
import { getAnimefromDB } from "./getAnimefromDB";
import { useSession, signOut } from "next-auth/react";
import OtakuLoadIcon from "@/components/icons/otakuLoad";
import { useTheme } from "next-themes";
import { Star, Tv } from "lucide-react";

const STATUS_OPTIONS = [
    { value: "completed", label: "Completado" },
    { value: "watching", label: "Viendo" },
    { value: "on_hold", label: "En espera" },
    { value: "dropped", label: "Abandonado" },
    { value: "plan_to_watch", label: "Planeando" },
] as const;


type Props = { view: 'grid' | 'list', mal_token: string, mal_refresh_token: string };

export default function ViewMalAnime({ view, mal_token, mal_refresh_token }: Props) {
    const { data: session } = useSession();
    const token = session?.user?.accessToken as string | undefined;
    const { theme } = useTheme()

    const [animeData, setAnimeData] = useState<any[]>([]);
    const [page, setPage] = useState<number>(1);
    const [status, setStatus] = useState<string>('completed');
    const [loading, setLoading] = useState<boolean>(false);
    const [hasMore, setHasMore] = useState<boolean>(true);

    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const limit = 6;

    useEffect(() => {
        if (!token) return;

        let cancelled = false;
        const fetchPage = async () => {
            // Evitar llamadas concurrentes
            if (loading) return;
            setLoading(true);

            try {
                const res = await fetchAnimefromDB(token, page, status, limit);
                if (!res) return;

                if (res.error) {
                    if (res.error === '401') {
                        signOut();
                    }
                } else {
                    const newItems = Array.isArray(res.data) ? res.data : [];
                    setAnimeData(prev => (page === 1 ? newItems : [...prev, ...newItems]));
                    // Si la respuesta trae menos que `limit`, no hay más páginas
                    setHasMore(newItems.length === limit);
                }
            } catch (err) {
                console.error("Error fetching anime:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchPage();

        return () => {
            cancelled = true;
        };

    }, [page, token, status]);

    useEffect(() => {
        if (!token) return;
        setAnimeData([]);
        setPage(1);
        setHasMore(true);

    }, [token, mal_token, mal_refresh_token]);

    // IntersectionObserver para el infinite scroll
    useEffect(() => {
        if (typeof window === 'undefined' || animeData.length === 0) return;

        const el = sentinelRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const first = entries[0];
                if (first.isIntersecting && hasMore && !loading) {
                    setPage(prev => prev + 1);
                }
            },
            { root: null, rootMargin: "400px", threshold: 0 }
        );

        observer.observe(el);
        return () => {
            if (el) observer.unobserve(el);
            observer.disconnect();
        };
    }, [animeData, hasMore, loading]);

    const mode = view;

    return (
        <div className="flex flex-col gap-3">
            {/* Filtro por estado con chips deslizables */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STATUS_OPTIONS.map((opt) => {
                    const isActive = status === opt.value;
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                                if (isActive) return;
                                setStatus(opt.value);
                                setAnimeData([]);
                                setPage(1);
                                setHasMore(true);
                            }}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                isActive
                                    ? "bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white shadow-sm"
                                    : "bg-neutral-100/70 text-neutral-600 border-black/5 hover:text-neutral-900 hover:bg-neutral-200/70 dark:bg-white/5 dark:text-neutral-400 dark:border-white/10 dark:hover:text-white dark:hover:bg-white/10"
                            }`}
                        >
                            {opt.label}
                        </button>
                    );
                })}
            </div>

            {animeData.length > 0 ? (
                mode === 'list' ? (
                    <div className="flex flex-col gap-2.5">
                        {animeData.map((anime, index) => (
                            <div
                                key={`${anime.title ?? index}-${index}`}
                                className="flex items-center gap-3 p-2 rounded-xl bg-neutral-100/60 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors"
                            >
                                <img
                                    src={anime.image}
                                    alt={anime.title}
                                    className="w-14 aspect-[2/3] object-cover rounded-lg shrink-0 ring-1 ring-black/10 dark:ring-white/10"
                                />
                                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-white leading-snug line-clamp-2">
                                        {anime.title}
                                    </h3>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-neutral-200/70 text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                                            <Tv className="w-3 h-3" />
                                            {anime.num_episodes_watched} ep.
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                            {anime.score > 0 ? anime.score : "—"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                        {animeData.map((anime, index) => (
                            <div
                                key={`${anime.title ?? index}-${index}`}
                                className="group relative aspect-[2/3] w-full rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-800 ring-1 ring-black/10 dark:ring-white/10"
                            >
                                <img
                                    src={anime.image}
                                    alt={anime.title}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <div className="absolute top-2 right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-sm text-[11px] font-semibold text-white ring-1 ring-white/15">
                                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                                    <span>{anime.score > 0 ? anime.score : "—"}</span>
                                </div>
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-2.5 pt-8">
                                    <h3 className="text-xs font-semibold text-white leading-snug line-clamp-2">
                                        {anime.title}
                                    </h3>
                                    <p className="mt-0.5 text-[10px] text-neutral-300">
                                        {anime.num_episodes_watched} ep. vistos
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : loading ? (
                mode === 'list' ? (
                    <div className="flex flex-col gap-2.5 animate-pulse">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-neutral-100/60 dark:bg-white/5 border border-black/5 dark:border-white/5">
                                <div className="w-14 aspect-[2/3] rounded-lg bg-neutral-200/80 dark:bg-white/10 shrink-0" />
                                <div className="flex flex-col gap-2 flex-1">
                                    <div className="h-3.5 w-3/4 rounded bg-neutral-200/80 dark:bg-white/10" />
                                    <div className="flex gap-1.5">
                                        <div className="h-5 w-14 rounded-md bg-neutral-200/80 dark:bg-white/10" />
                                        <div className="h-5 w-10 rounded-md bg-neutral-200/80 dark:bg-white/10" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2.5 animate-pulse">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="aspect-[2/3] w-full rounded-xl bg-neutral-200/80 dark:bg-white/10" />
                        ))}
                    </div>
                )
            ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 py-8 px-4 rounded-xl border border-dashed border-black/10 dark:border-white/10 text-center">
                    <Tv className="w-5 h-5 text-neutral-400" />
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        No hay animes en esta categoría.
                    </span>
                </div>
            )}

            {/* Sentinel para detectar cuando estamos al final */}
            <div ref={sentinelRef} className="h-4" />

            {/* Loader / estado */}
            <div className="flex justify-center items-center">
                {loading && animeData.length > 0 && (
                    <OtakuLoadIcon color={theme === "dark" ? "#ea527d" : "#b50638"} className="w-full size-32 p-4" />
                )}
                {!hasMore && !loading && animeData.length > 0 && (
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 py-1">
                        No hay más resultados
                    </span>
                )}
            </div>
        </div>
    );
}

export const fetchAnimefromDB = async (token: string, page: number, status: string, limit: number) => {
    const res = await getAnimefromDB(token, page, status, limit);
    return res;
};
