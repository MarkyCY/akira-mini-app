import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { getMALStats } from './getMALStats';
import { Cake, RotateCcw, Star } from 'lucide-react';

import { MalUser } from '@/lib/MyAnimeList';
import BlurFade from '../../../magicui/blur-fade';
import { refreshTokenMal } from './refreshTokenMal';
import { getMALAnimes } from './getMALAnimes';
import { useSession } from "next-auth/react";

export default function MAL_Stats() {
    const mal_token = Cookies.get('mal_token') || '';
    const mal_refresh_token = Cookies.get('mal_refresh_token') || '';

    const { data: session } = useSession();
    const token = session?.user?.accessToken as string | undefined;

    const [stats, setStats] = useState<MalUser | null>(null);

    const fetchAnimeData = async (token: string, mal_token: string) => {
        await getMALAnimes(token, mal_token);
    }

    useEffect(() => {
        const savedStats = Cookies.get('mal_data') || null;

        if (savedStats) {
            setStats(JSON.parse(savedStats));
        } else if (token) {
            fetchData(mal_token, mal_refresh_token, token, setStats);
        }
        if (!token) return;
        fetchAnimeData(token, mal_token);
    }, [mal_token, mal_refresh_token, setStats]);

    return (
        <BlurFade
            delay={0}
            duration={0.50}
            inView
            className="w-full h-auto max-w-sm flex flex-col gap-4 p-4 sm:p-5 bg-white border border-black/10 rounded-2xl shadow-sm dark:bg-neutral-900 dark:border-white/10"
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                    <h5 className="text-base font-semibold tracking-tight text-gray-900 md:text-lg dark:text-white truncate">
                        {stats?.name || 'Estadísticas'}
                    </h5>
                    {stats?.birthday && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                            <Cake className="w-3 h-3" />
                            <span>{stats.birthday}</span>
                        </span>
                    )}
                </div>
                <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-[#2E51A2]/10 text-[#2E51A2] dark:bg-[#2E51A2]/25 dark:text-sky-300 border border-[#2E51A2]/20">
                    MyAnimeList
                </span>
            </div>

            {stats && stats.anime_statistics ? (() => {
                const s = stats.anime_statistics;
                const statusRows = [
                    { label: 'Viendo', value: s.num_items_watching ?? 0, barClass: 'bg-emerald-500', dotClass: 'bg-emerald-500' },
                    { label: 'Completados', value: s.num_items_completed ?? 0, barClass: 'bg-sky-500', dotClass: 'bg-sky-500' },
                    { label: 'En espera', value: s.num_items_on_hold ?? 0, barClass: 'bg-amber-400', dotClass: 'bg-amber-400' },
                    { label: 'Abandonados', value: s.num_items_dropped ?? 0, barClass: 'bg-rose-500', dotClass: 'bg-rose-500' },
                    { label: 'Planeados', value: s.num_items_plan_to_watch ?? 0, barClass: 'bg-neutral-400 dark:bg-neutral-500', dotClass: 'bg-neutral-400 dark:bg-neutral-500' },
                ];
                const total = statusRows.reduce((acc, row) => acc + row.value, 0);
                const rewatched = s.num_times_rewatched ?? 0;

                return (
                    <>
                        {/* KPIs principales */}
                        <div className="grid grid-cols-3 gap-2">
                            <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 border border-black/5 dark:border-white/5 px-3 py-2.5">
                                <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                    {s.num_items}
                                </span>
                                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    Animes
                                </span>
                            </div>
                            <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 border border-black/5 dark:border-white/5 px-3 py-2.5">
                                <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                    {s.num_episodes}
                                </span>
                                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    Episodios
                                </span>
                            </div>
                            <div className="flex flex-col gap-0.5 rounded-xl bg-neutral-100/80 dark:bg-white/5 border border-black/5 dark:border-white/5 px-3 py-2.5">
                                <span className="inline-flex items-center gap-1 text-lg font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
                                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                    {s.mean_score}
                                </span>
                                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    Puntuación
                                </span>
                            </div>
                        </div>

                        {/* Barra de distribución por estado */}
                        {total > 0 && (
                            <div className="flex flex-col gap-2.5">
                                <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-200/70 dark:bg-white/10">
                                    {statusRows.map((row) =>
                                        row.value > 0 ? (
                                            <div
                                                key={row.label}
                                                className={`${row.barClass} h-full transition-all`}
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
                                    {rewatched > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                                                <RotateCcw className="w-2.5 h-2.5" />
                                                <span>Repeticiones</span>
                                            </span>
                                            <span className="font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                                                {rewatched}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                );
            })() : (
                <div className="flex flex-col gap-3 animate-pulse">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="h-14 rounded-xl bg-neutral-200/70 dark:bg-white/5" />
                        <div className="h-14 rounded-xl bg-neutral-200/70 dark:bg-white/5" />
                        <div className="h-14 rounded-xl bg-neutral-200/70 dark:bg-white/5" />
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-200/70 dark:bg-white/5" />
                    <div className="grid grid-cols-2 gap-2">
                        <div className="h-3.5 rounded bg-neutral-200/70 dark:bg-white/5" />
                        <div className="h-3.5 rounded bg-neutral-200/70 dark:bg-white/5" />
                        <div className="h-3.5 rounded bg-neutral-200/70 dark:bg-white/5" />
                        <div className="h-3.5 rounded bg-neutral-200/70 dark:bg-white/5" />
                    </div>
                </div>
            )}
        </BlurFade>
    )
}

const fetchData = async (
    mal_token: string,
    mal_refresh_token: string,
    token: string,
    setStats: (stats: MalUser | null) => void
) => {
    if (mal_token) {
        const res = await getMALStats(mal_token, token);

        if (res.error && res.error === 'invalid_token') {
            // setStats(null);
            // Cookies.remove('mal_token');
            const refresh = await refreshToken(mal_refresh_token);

            if (refresh) {
                const res = await getMALStats(refresh.access_token, token);
                setStats(res);
            }
        } else {
            setStats(res);
            Cookies.set('mal_data', JSON.stringify(res), {
                expires: 0.5 / 24, // 30 minutos
            });
        }
    } else if (mal_refresh_token) {
        const refresh = await refreshToken(mal_refresh_token);

        if (refresh) {
            const res = await getMALStats(refresh.access_token, token);
            setStats(res);
        }
    }
};

const refreshToken = async (mal_refresh_token: string) => {
    const refresh = await refreshTokenMal(mal_refresh_token)

    if (!refresh.error) {
        Cookies.set('mal_token', refresh.access_token, { expires: 1 / 24 });
        Cookies.set('mal_refresh_token', refresh.refresh_token, { expires: 30 });
        return refresh;
    } else {
        Cookies.remove('mal_token');
        Cookies.remove('mal_refresh_token');
        window.location.reload();
        throw new Error('Error al refrescar el token');
    }
}