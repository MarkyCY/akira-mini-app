import { TopAdmin } from '@/lib/StatsDaily';
import Link from 'next/link';
import { UserAvatar } from '@/components/ui/user-avatar';

interface AdminViewProps {
    user: TopAdmin;
}

export default function AdminView({ user }: AdminViewProps) {
    return (
        <Link href={`/user/${user.user_id}`} className='flex items-center gap-3'>
            <UserAvatar
                src={user.avatar}
                name={user.first_name}
                userId={user.user_id}
                alt={user.first_name || user.user_id.toString()}
                className="w-10 h-10"
                fallbackClassName="text-sm"
            />
            <div className="text-foreground">
                <div className='font-medium text-left'>{user.first_name || "No Name"}</div>
                <div className="text-xs text-muted-foreground">
                    {user.deleted} borrados, {user.banned} baneados, {user.kicked} expulsados
                </div>
            </div>
        </Link>
    );
}
