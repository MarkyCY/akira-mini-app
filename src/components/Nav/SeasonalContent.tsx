'use client';
import { useEffect, useState } from "react";
import BlurFade from "../magicui/blur-fade";
import SparklesText from "../magicui/sparkles-text";
import SeasonButton from "../Home/Space/Season/seasonButtons";
import Image from "next/image";
import { fetchSeasonalAnime } from "@/ServerActions/getSeasonGQL";
import OtakuLoadIcon from "../icons/otakuLoad";
import { useTheme } from "next-themes";

export default function ShopContent() {
    const season = (() => {
        const month = new Date().getMonth() + 1;
        if (month >= 1 && month <= 3) return 'WINTER';
        if (month >= 4 && month <= 6) return 'SPRING';
        if (month >= 7 && month <= 9) return 'SUMMER';
        if (month >= 10 && month <= 12) return 'FALL';
        return 'WINTER';
    })();

    const [selected, setSelected] = useState(season);
    const [age, setAge] = useState<any>(new Date().getFullYear());
    const [seasonData, setSeasonData] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(true);
    const [loading, setLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(false); // Nuevo estado
    const { theme } = useTheme()
    
    const changeSeason = (Season: string) => {
        setSelected(Season);
        setPage(1);
    };

    const changeAge = (Age: any) => {
        setAge(Age);
        setPage(1);
    }

    // Cargar datos iniciales
    useEffect(() => {
        setSeasonData([]);
        setPage(1);
        setHasNextPage(true);
        loadSeasonData(1, selected, age, setSeasonData, setHasNextPage, setPage, setLoading, setIsFetching, true);
    }, [selected, age]);

    // Scroll infinito usando IntersectionObserver
    useEffect(() => {
        if (!hasNextPage || loading || isFetching) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    loadSeasonData(page, selected, age, setSeasonData, setHasNextPage, setPage, setLoading, setIsFetching);
                }
            },
            { rootMargin: '100px' } // Reduce el margen para evitar múltiples detecciones
        );

        const target = document.querySelector("#scroll-anchor");
        if (target) observer.observe(target);

        return () => {
            if (target) observer.unobserve(target);
        };
    }, [hasNextPage, loading, isFetching, page, selected, age]); // Añade isFetching como dependencia

    const formatStartDate = (startDate: any) => {
        const { year, month, day } = startDate;

        if (!year) return "Fecha no disponible";
        if (year && !month && !day) return `Estreno: ${year}`;
        if (year && month && !day) {
            const monthName = new Date(year, month - 1).toLocaleString("default", { month: "long" });
            return `Estreno: ${monthName} ${year}`;
        }
        if (year && month && day) {
            const formattedDate = new Date(year, month - 1, day).toLocaleDateString("es-ES", {
                year: "numeric",
                month: "long",
                day: "numeric",
            });
            return `Estreno: ${formattedDate}`;
        }
        return "Fecha no disponible";
    };

    return (
        <div className="grid items-start gap-3">
            <div className="flex justify-center w-full h-auto max-w-sm pt-3" id="header">
                <BlurFade delay={0} duration={0.50} inView>
                    <SparklesText
                        sparklesCount={2}
                        className="text-xl font-normal tracking-tighter dark:text-neutral-200"
                        text="Calendario Anime"
                    />
                </BlurFade>
            </div>
            <SeasonButton selected={selected} setSelected={changeSeason} setAge={changeAge} />
            <div className="grid grid-cols-2 items-start gap-3">
                {seasonData.map((anime) => {
                    const title = anime.title.romaji || anime.title.english || anime.title.native;
                    return (
                        <BlurFade
                            delay={0.05}
                            duration={0.45}
                            inView
                            key={anime.id}
                            className="group relative flex flex-col overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-900 shadow-sm w-full aspect-[2/3]"
                        >
                            {/* Imagen de fondo */}
                            <Image
                                src={anime.coverImage.large}
                                alt={title}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                sizes="(max-width: 460px) 50vw, 200px"
                            />

                            {/* Gradiente inferior para legibilidad */}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/95 via-black/70 to-transparent z-10" />

                            {/* Overlay para contenido adulto */}
                            {anime.isAdult && (
                                <div className="absolute inset-0 z-30 backdrop-blur-md bg-black/30 flex items-center justify-center p-2">
                                    <span className="text-[11px] font-medium text-white rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-sm">
                                        +18
                                    </span>
                                </div>
                            )}

                            {/* Título y fecha */}
                            <div className="relative mt-auto z-20 p-2.5 flex flex-col gap-1">
                                <h4 className="text-white font-semibold text-sm leading-snug line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                                    {title}
                                </h4>
                                <p className="text-[11px] font-medium text-neutral-200 line-clamp-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                                    {formatStartDate(anime.startDate)}
                                </p>
                            </div>
                        </BlurFade>
                    );
                })}
            </div>

            {loading && seasonData.length === 0 && (
                <div className="grid grid-cols-2 gap-3 animate-pulse">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="aspect-[2/3] w-full rounded-2xl bg-neutral-200/80 dark:bg-neutral-800/70" />
                    ))}
                </div>
            )}

            {loading && seasonData.length > 0 && (
                <div>
                    <OtakuLoadIcon color={theme === "dark" ? "#ea527d" : "#b50638"} className="w-full size-36 p-4" />
                </div>
            )}
            <div id="scroll-anchor" style={{ height: "1px" }}></div>
        </div>
    );
}

export const loadSeasonData = async (
    page: number,
    selected: string,
    age: any,
    setSeasonData: (data: ((prev: any[]) => any[]) | any[]) => void,
    setHasNextPage: (hasNext: boolean) => void,
    setPage: (page: ((prev: number) => number) | number) => void,
    setLoading: (loading: boolean) => void,
    setIsFetching: (fetching: boolean) => void,
    reset: boolean = false
) => {
    setIsFetching(true);
    setLoading(true);

    try {
        const data = await fetchSeasonalAnime(page, 10, selected, age);

        setSeasonData(prev => (reset ? data.media : [...prev, ...data.media]));
        setHasNextPage(data.pageInfo.hasNextPage);
        setPage(prev => prev + 1);
    } catch (error) {
        console.error("Error loading data:", error);
    } finally {
        setIsFetching(false);
        setLoading(false);
    }
};
