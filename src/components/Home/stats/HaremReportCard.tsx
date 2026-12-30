'use client';

import { useState } from "react";
import { ChevronDown, ChevronUp, Heart, Sparkles } from "lucide-react";
import BlurFade from "../../magicui/blur-fade";
import HaremEntryView from "./HaremEntryView";
import { HaremReport } from "@/lib/HaremReport";

const DEFAULT_VISIBLE = 5;

export default function HaremReportCard({ data }: { data: HaremReport }) {
    const [expanded, setExpanded] = useState(false);

    const fechaStr = typeof data.fecha === 'string'
        ? data.fecha
        : data.fecha.toISOString().split('T')[0];
    const fecha = new Date(fechaStr + '+00:00').toLocaleDateString('es-ES', {
        timeZone: 'America/Havana',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const visibleWaifus = expanded ? data.waifus : data.waifus.slice(0, DEFAULT_VISIBLE);
    const visibleHusbandos = expanded ? data.husbandos : data.husbandos.slice(0, DEFAULT_VISIBLE);
    const hiddenCount =
        Math.max(0, data.waifus.length - DEFAULT_VISIBLE) +
        Math.max(0, data.husbandos.length - DEFAULT_VISIBLE);
    const hasMore = hiddenCount > 0;

    return (
        <BlurFade
            delay={0.15}
            duration={0.50}
            inView
            className="w-full h-auto p-4 sm:p-5 bg-white rounded-2xl shadow-sm dark:bg-neutral-900"
        >
            <div className="flex items-start justify-between gap-2 pb-3.5 border-b border-black/5 dark:border-white/5">
                <h5 className="text-sm sm:text-base font-semibold tracking-tight text-gray-900 dark:text-white">
                    Reporte del Harem
                </h5>
                <span className="shrink-0 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    {fecha}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3.5">
                {/* Columna Waifus */}
                <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Heart className="w-3 h-3 text-rose-400 fill-rose-400/30" />
                            Waifus
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-300 tabular-nums">
                            {data.waifus_count}
                        </span>
                    </div>
                    {visibleWaifus.length > 0 ? (
                        <div className="flex flex-col gap-1.5">
                            {visibleWaifus.map((entry) => (
                                <HaremEntryView
                                    key={`${entry.user_id}-${entry.date.toString()}`}
                                    entry={entry}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground italic py-2">
                            Sin waifus registradas
                        </p>
                    )}
                </div>

                {/* Columna Husbandos */}
                <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Sparkles className="w-3 h-3 text-sky-400" />
                            Husbandos
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-300 tabular-nums">
                            {data.husbandos_count}
                        </span>
                    </div>
                    {visibleHusbandos.length > 0 ? (
                        <div className="flex flex-col gap-1.5">
                            {visibleHusbandos.map((entry) => (
                                <HaremEntryView
                                    key={`${entry.user_id}-${entry.date.toString()}`}
                                    entry={entry}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground italic py-2">
                            Sin husbandos registrados
                        </p>
                    )}
                </div>
            </div>

            {hasMore && (
                <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="mt-3.5 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-100/80 hover:bg-neutral-200/70 dark:bg-white/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/10 transition-colors"
                >
                    {expanded ? (
                        <>
                            <span>Ver menos</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                        </>
                    ) : (
                        <>
                            <span>Ver lista completa (+{hiddenCount})</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                        </>
                    )}
                </button>
            )}
        </BlurFade>
    );
}
