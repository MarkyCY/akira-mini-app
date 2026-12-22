import { HaremEntry } from '@/lib/HaremReport';
import Link from 'next/link';
import { UserAvatar } from '@/components/ui/user-avatar';

interface HaremEntryViewProps {
    entry: HaremEntry;
}

export default function HaremEntryView({ entry }: HaremEntryViewProps) {
    const d = typeof entry.date === 'string' ? new Date(entry.date + '+00:00') : entry.date;
    const datePart = d.toLocaleDateString('es-CU', { timeZone: 'America/Havana', day: '2-digit', month: '2-digit', year: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { timeZone: 'America/Havana', hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = `${datePart} ${timePart}`;

    return (
        <Link href={`/user/${entry.user_id}`} className='flex items-start'>
            <div className="text-foreground min-w-0">
                <div className='flex items-center gap-1 font-medium text-left'>
                    <UserAvatar
                        src={entry.avatar}
                        name={entry.first_name}
                        userId={entry.user_id}
                        alt={entry.first_name || entry.user_id.toString()}
                        className="w-4 h-4"
                        fallbackClassName="text-[9px] leading-none"
                    />
                    <span className="truncate">{entry.first_name || "No Name"}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                    {dateStr}
                </div>
            </div>
        </Link>
    )
}
