import { HaremEntry } from '@/lib/HaremReport';
import Link from 'next/link';
import { UserAvatar } from '@/components/ui/user-avatar';

interface HaremEntryViewProps {
    entry: HaremEntry;
}

export default function HaremEntryView({ entry }: HaremEntryViewProps) {
    const d = typeof entry.date === 'string' ? new Date(entry.date + '+00:00') : entry.date;
    const datePart = d.toLocaleDateString('es-CU', { timeZone: 'America/Havana', day: '2-digit', month: '2-digit' });
    const timePart = d.toLocaleTimeString('en-US', { timeZone: 'America/Havana', hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = `${datePart} · ${timePart}`;

    return (
        <Link
            href={`/user/${entry.user_id}`}
            className="flex items-center gap-2 py-1 transition-opacity hover:opacity-85 min-w-0"
        >
            <UserAvatar
                src={entry.avatar}
                name={entry.first_name}
                userId={entry.user_id}
                alt={entry.first_name || entry.user_id.toString()}
                className="w-6 h-6 shrink-0"
                fallbackClassName="text-[10px] leading-none font-semibold"
            />
            <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate leading-tight">
                    {entry.first_name || "No Name"}
                </span>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate leading-tight mt-0.5">
                    {dateStr}
                </span>
            </div>
        </Link>
    );
}
