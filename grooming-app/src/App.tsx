import { Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navigation from './components/Navigation';
import { supabase } from './lib/supabaseClient';

function App() {
  const { user } = useAuth();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navigation onSignOut={handleSignOut} userRole={user?.role} isAuthenticated={Boolean(user)} />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
