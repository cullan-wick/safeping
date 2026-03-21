import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Wind, Users } from 'lucide-react';

const tabs = [
  { path: '/dashboard', icon: Home, label: 'Home' },
  { path: '/test', icon: Wind, label: 'Test' },
  { path: '/setup/contacts', icon: Users, label: 'Contacts' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-sp-slate/95 backdrop-blur-sm border-t border-white/5 px-6 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="flex justify-around">
        {tabs.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 transition-colors ${
                isActive ? 'text-sp-blue' : 'text-sp-gray'
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
