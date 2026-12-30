'use client';
import { UserAvatar } from "@/components/ui/user-avatar";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import {
    AlertTriangle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Hash,
    RotateCcw,
    ShieldCheck,
    Star,
    XCircle,
} from "lucide-react";

import { getUserSide } from "@/components/Home/Profile/serverAction/getUser";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { User } from "@/lib/getUser";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { getMALUserfromDB } from "../Profile/MyAnimeList/getMALUserfromDB";
import BlurFade from "@/components/magicui/blur-fade";

interface UserProfileProps {
    currentUserStats: {
        num_items_watching: number;
        num_items_completed: number;
        num_items_on_hold: number;
        num_items_dropped: number;
        num_items_plan_to_watch: number;
        num_items: number;
        num_days_watched: number;
        num_days: number;
        num_episodes: number;
        num_times_rewatched: number;
        mean_score: number;
    };
}

const API_S3 = process.env.NEXT_PUBLIC_S3_URL;

export default function ShowUser({ user_id }: { user_id: number }) {
    const router = useRouter();
    const { data: session } = useSession();
    const token = session?.user?.accessToken;
    const { theme } = useTheme();
    const [userData, setUserData] = useState<User | null>(null);
    const [malData, setMalData] = useState<UserProfileProps["currentUserStats"] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showElement, setShowElement] = useState(true);
    const [cacheBust] = useState(() => Date.now());

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token) {
                    const responseData = await getUserSide(token, user_id);
                    setUserData(responseData);
                }
            } catch (error: any) {
                console.error('Error al obtener los datos:', error);
            }

            try {
                if (token) {
                    const responseData = await getMALUserfromDB(token, user_id);
                    setMalData(responseData?.anime_statistics ?? null);
                }
            } catch (error: any) {
                console.error('Error al obtener los datos:', error);
            }
        };
        fetchData();
    }, [user_id, token]);

    return (
        <div className="flex flex-col gap-3">
            {/* Botón volver */}
            <button
                type="button"
                onClick={() => router.back()}
                className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white bg-white dark:bg-neutral-900 shadow-sm transition-colors"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
            </button>

            {userData ? (
                <>
                    {/* Tarjeta principal del perfil */}
                    <BlurFade
                        delay={0}
                        duration={0.45}
                        inView
                        className="w-full overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-neutral-900"
                    >
                        {/* Banner / Tarjeta personalizable 2:1 */}
                        <div className="relative aspect-[2/1] w-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black overflow-hidden">
                            {isLoading && showElement && (
                                <div className="absolute inset-0 flex items-center justify-center bg-neutral-100 dark:bg-neutral-900">
                                    <FlickeringGrid
                                        className="absolute inset-0 z-0 [mask-image:radial-gradient(450px_circle_at_center,white,transparent)]"
                                        squareSize={4}
                                        gridGap={2}
                                        color={theme === "dark" ? "#fff" : "#000"}
                                        maxOpacity={0.6}
                                        flickerChance={0.1}
                                    />
                                </div>
                            )}
                            {showElement && (
                                <Image
                                    src={`${API_S3}/akira-senpai/canvas/${userData.user_id}.webp?${cacheBust}`}
                                    alt=""
                                    fill
                                    unoptimized
                                    className={`object-cover transition-opacity duration-500 ${
                                        isLoading ? "opacity-0" : "opacity-100"
                                    }`}
                                    onLoad={() => setIsLoading(false)}
                                    onError={() => {
                                        setIsLoading(false);
                                        setShowElement(false);
                                    }}
                                />
                            )}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/50 to-transparent" />
                        </div>

                        {/* Avatar y datos */}
                        <div className="relative px-4 sm:px-5 pb-5">
                            <div className="flex flex-col items-center -mt-12">
                                <UserAvatar
                                    src={userData.avatar}
                                    name={userData.first_name || userData.username}
                                    userId={userData.user_id}
                                    alt={userData.username || userData.first_name || "Avatar"}
                                    className="h-24 w-24 border-4 border-white dark:border-neutral-900 shadow-lg"
                                    fallbackClassName="text-3xl font-bold"
                                />

                                <div className="text-center mt-3">
                                    {userData.first_name && (
                                        <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                                            {userData.first_name}
                                        </h1>
                                    )}
                                    {userData.username && (
                                        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                                            @{userData.username}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-center flex-wrap gap-1.5 mt-2.5">
                                        {userData.is_mod && (
                                            <Badge
                                                variant="secondary"
                                                className="inline-flex items-center gap-1 bg-sky-500/10 text-sky-600 dark:text-sky-300 border-0 text-[11px]"
                                            >
                                                <ShieldCheck className="w-3 h-3" />
                                                Moderador
                                            </Badge>
                                        )}
                                        <Badge
                                            variant="secondary"
                                            className={`inline-flex items-center gap-1 text-[11px] border-0 ${
                                                userData.disabled
                                                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-300"
                                                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                                            }`}
                                        >
                                            {userData.disabled ? (
                                                <XCircle className="w-3 h-3" />
                                            ) : (
                                                <CheckCircle2 className="w-3 h-3" />
                                            )}
                                            {userData.disabled ? "Deshabilitado" : "Activo"}
                                        </Badge>
                                        <Badge
                                            variant="secondary"
                                            className={`inline-flex items-center gap-1 text-[11px] border-0 ${
                                                (userData.warnings || 0) > 0
                                                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-300"
                                                    : "bg-neutral-100 text-neutral-600 dark:bg-white/5 dark:text-neutral-400"
                                            }`}
                                        >
                                            <AlertTriangle className="w-3 h-3" />
                                            {userData.warnings || 0} advertencias
                                        </Badge>
                                    </div>
                                </div>

                                {userData.description && (
                                    <p className="mt-3 text-center text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed px-2">
                                        {userData.description}
                                    </p>
                                )}
                            </div>

                            {/* Metadata de cuenta */}
                            <div className="mt-4 pt-3.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                                <span className="inline-flex items-center gap-1 min-w-0 truncate">
                                    <Calendar className="w-3 h-3 shrink-0" />
                                    <span className="truncate">
                                        {userData.enter_date
                                            ? new Date(userData.enter_date * 1000).toLocaleDateString("es-ES", {
                                                  year: "numeric",
                                                  month: "short",
                                                  day: "numeric",
                                              })
                                            : "Indefinido"}
                                    </span>
                                </span>
                                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                    <Hash className="w-3 h-3" />
                                    {userData.user_id}
                                </span>
                            </div>
                        </div>
                    </BlurFade>

                    {/* Tarjeta de estadísticas de MyAnimeList */}
                    {malData && (() => {
                        const statusRows = [
                            { label: "Viendo", value: malData.num_items_watching ?? 0, barClass: "bg-emerald-500", dotClass: "bg-emerald-500" },
                            { label: "Completados", value: malData.num_items_completed ?? 0, barClass: "bg-sky-500", dotClass: "bg-sky-500" },
                            { label: "En espera", value: malData.num_items_on_hold ?? 0, barClass: "bg-amber-400", dotClass: "bg-amber-400" },
                            { label: "Abandonados", value: malData.num_items_dropped ?? 0, barClass: "bg-rose-500", dotClass: "bg-rose-500" },
                            { label: "Planeados", value: malData.num_items_plan_to_watch ?? 0, barClass: "bg-neutral-400 dark:bg-neutral-500", dotClass: "bg-neutral-400 dark:bg-neutral-500" },
                        ];
                        const total = statusRows.reduce((acc, row) => acc + row.value, 0);

                        return (
                            <BlurFade
                                delay={0.1}
                                duration={0.45}
                                inView
                                className="w-full flex flex-col gap-4 p-4 sm:p-5 bg-white rounded-2xl shadow-sm dark:bg-neutral-900"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
                                        Estadísticas de Anime
                                    </h2>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-[#2E51A2]/10 text-[#2E51A2] dark:bg-[#2E51A2]/25 dark:text-sky-300">
                                        MAL
                                    </span>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 px-3 py-2.5">
                                        <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                            {malData.num_items}
                                        </span>
                                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                            Animes
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 px-3 py-2.5">
                                        <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                            {malData.num_episodes}
                                        </span>
                                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                            Episodios
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 px-3 py-2.5">
                                        <span className="inline-flex items-center gap-1 text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                            {malData.mean_score.toFixed(2)}
                                        </span>
                                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                            Puntuación
                                        </span>
                                    </div>
                                </div>

                                {total > 0 && (
                                    <div className="flex flex-col gap-2.5">
                                        <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-200/70 dark:bg-white/10">
                                            {statusRows.map((row) =>
                                                row.value > 0 ? (
                                                    <div
                                                        key={row.label}
                                                        className={`${row.barClass} h-full`}
                                                        style={{ width: `${(row.value / total) * 100}%` }}
                                                        title={`${row.label}: ${row.value}`}
                                                    />
                                                ) : null
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                                            {statusRows.map((row) => (
                                                <div key={row.label} className="flex items-center justify-between text-xs">
                                                    <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                                                        <span className={`size-2 rounded-full ${row.dotClass}`} />
                                                        <span>{row.label}</span>
                                                    </span>
                                                    <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                                                        {row.value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/5 dark:border-white/5 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400">
                                            <Clock className="w-3 h-3" />
                                            Días vistos
                                        </span>
                                        <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                                            {malData.num_days.toFixed(1)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400">
                                            <RotateCcw className="w-3 h-3" />
                                            Repeticiones
                                        </span>
                                        <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                                            {malData.num_times_rewatched}
                                        </span>
                                    </div>
                                </div>
                            </BlurFade>
                        );
                    })()}
                </>
            ) : (
                <div className="w-full overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-neutral-900 animate-pulse">
                    <div className="aspect-[2/1] w-full bg-neutral-200/80 dark:bg-white/5" />
                    <div className="px-5 pb-5">
                        <div className="flex flex-col items-center -mt-12">
                            <div className="h-24 w-24 rounded-full bg-neutral-300 dark:bg-neutral-800 border-4 border-white dark:border-neutral-900" />
                            <div className="mt-4 h-5 w-36 rounded bg-neutral-200/80 dark:bg-white/10" />
                            <div className="mt-2 h-3.5 w-24 rounded bg-neutral-200/80 dark:bg-white/10" />
                            <div className="mt-3 flex gap-2">
                                <div className="h-5 w-16 rounded-full bg-neutral-200/80 dark:bg-white/10" />
                                <div className="h-5 w-24 rounded-full bg-neutral-200/80 dark:bg-white/10" />
                            </div>
                        </div>
                        <div className="mt-5 pt-3 border-t border-black/5 dark:border-white/5 flex justify-between">
                            <div className="h-3 w-24 rounded bg-neutral-200/80 dark:bg-white/10" />
                            <div className="h-3 w-16 rounded bg-neutral-200/80 dark:bg-white/10" />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
