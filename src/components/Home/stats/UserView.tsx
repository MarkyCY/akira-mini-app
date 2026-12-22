import { TopUser } from '@/lib/StatsDaily';
import { BorderBeam } from '../../magicui/border-beam';
import SparklesText from '../../magicui/sparkles-text';
import Link from 'next/link';
import { UserAvatar } from '@/components/ui/user-avatar';

// Usa la interfaz en tu componente
export default function UserView({ user, premium }: {
    user: TopUser;
    premium: boolean;
}) {
    function normalizeText(text: string) {
        return Array.from(text)
          .filter((char) => {
            const code = char.codePointAt(0) ?? 0;
      
            // Elimina:
            // - Caracteres de control (U+0000 a U+001F y U+007F)
            // - Caracteres Hangul Jamo (U+1100 a U+11FF)
            // - Caracteres invisibles comunes como U+200B (Zero Width Space), etc.
            return !(
              (code >= 0x0000 && code <= 0x001F) ||  // control
              code === 0x007F ||                    // DEL
              (code >= 0x1100 && code <= 0x11FF) || // Hangul Jamo
              (code >= 0x200B && code <= 0x200F) || // Zero-width characters
              (code >= 0x202A && code <= 0x202E) || // bidi control
              (code >= 0x2060 && code <= 0x206F)    // invisible formatting chars
            );
          })
          .join('');
      }

    return (
        <Link href={`/user/${user.user_id}`} className='flex items-center gap-3'>
            <div className='relative'>
                <div className="relative">
                    {premium && (<BorderBeam className='rounded-full' />)}
                    <UserAvatar
                        src={user.avatar}
                        name={user.first_name}
                        userId={user.user_id}
                        alt={user.first_name || "avt"}
                        className="w-10 h-10"
                        fallbackClassName="text-sm"
                    />
                </div>
            </div>
            <div className="text-foreground" style={{direction: "ltr", textAlign: "left"}}>
                {premium ? (
                    <SparklesText className="text-sm font-medium text-left" sparklesCount={2} text={normalizeText(user.first_name || "No Name")} colors={{ first: "#FFD700", second: "#DAA520" }} />
                ) : (
                    <div className='font-medium text-left'>{normalizeText(user.first_name || "No Name")}</div>
                )}
                <div className="text-xs text-muted-foreground">
                    {user.messages} mensajes, {user.avg_chars} caracteres por mensaje
                </div>
            </div>
        </Link>
    )
}