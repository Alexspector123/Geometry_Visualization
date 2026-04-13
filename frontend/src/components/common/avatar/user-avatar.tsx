import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ClerkUser } from '@/interface';

export default function UserAvatar(props: { user: ClerkUser; className?: string }) {
  const { user, className } = props;
  return (
    <Avatar className={className}>
      {user?.imageUrl && <AvatarImage src={user?.imageUrl} alt='avatar' className='object-cover' />}
      <AvatarFallback>{`${user?.name}`.toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
