import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/router';

export default function Home() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = () => {
    signOut();
  };

  return (
    <div>
      <h1>Welcome to SheinReview</h1>
      {user ? (
        <div>
          <p>Welcome, {user.displayName}!</p>
          <button onClick={handleSignOut}>Sign Out</button>
          {/* TODO: Add search and product listing */}
        </div>
      ) : (
        <div>
          <button onClick={() => router.push('/signin')}>Sign In</button>
          <button onClick={() => router.push('/signup')}>Sign Up</button>
        </div>
      )}
    </div>
  );
}