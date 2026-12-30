import { useState } from 'react';
import Cookies from 'js-cookie';
import { LayoutGrid, List } from 'lucide-react';

import BlurFade from '../../../magicui/blur-fade';
import ViewMalAnime from './viewMalAnime';

export default function MAL_Animes() {

    const mal_token = Cookies.get('mal_token') || '';
    const mal_refresh_token = Cookies.get('mal_refresh_token') || '';

    const [view, setView] = useState<'grid' | 'list'>('list');

    return (
        <BlurFade
            delay={0}
            duration={0.50}
            inView
            className="w-full h-auto max-w-sm flex flex-col gap-3 p-4 sm:p-5 bg-white border border-black/10 rounded-2xl shadow-sm dark:bg-neutral-900 dark:border-white/10"
        >
            <div className="flex items-center justify-between gap-2">
                <h5 className="text-base font-semibold tracking-tight text-gray-900 md:text-lg dark:text-white">
                    Lista de Animes
                </h5>
                <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 border border-black/10 dark:border-white/10">
                    <button
                        type="button"
                        aria-label="Vista de lista"
                        title="Vista de lista"
                        onClick={() => setView('list')}
                        className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
                            view === 'list'
                                ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-900 dark:text-white ring-1 ring-black/5 dark:ring-white/10'
                                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                    >
                        <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        aria-label="Vista de cuadrícula"
                        title="Vista de cuadrícula"
                        onClick={() => setView('grid')}
                        className={`inline-flex items-center justify-center p-1.5 rounded-md transition-all ${
                            view === 'grid'
                                ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-900 dark:text-white ring-1 ring-black/5 dark:ring-white/10'
                                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
            <ViewMalAnime view={view} mal_token={mal_token} mal_refresh_token={mal_refresh_token} />
        </BlurFade>
    )
}