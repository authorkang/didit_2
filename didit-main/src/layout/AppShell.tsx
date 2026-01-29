import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Calendar, BarChart3 } from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isCalendar = location.pathname === '/calendar';
  const isReview = location.pathname.startsWith('/review');

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white">
      {/* Header */}
      <header className="gradient-header px-4 py-6 flex items-center justify-center flex-shrink-0">
        <button
          onClick={() => navigate('/')}
          className="text-3xl font-bold text-white hover:opacity-90 transition-opacity"
        >
          Didit
        </button>
      </header>

      {/* Body - 스크롤 영역 */}
      <main id="app-main" className="flex-1 overflow-y-auto">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white flex-shrink-0">
        <nav className="flex justify-around items-center h-16">
          <button
            onClick={() => {
              navigate('/');
              // 홈 화면으로 이동하거나 이미 홈 화면에 있을 때 최상단으로 스크롤
              setTimeout(() => {
                const main = document.getElementById('app-main');
                if (main) {
                  main.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }, 100);
            }}
            className={`flex flex-col items-center justify-center flex-1 h-full ${
              isHome ? 'text-gray-800' : 'text-gray-400'
            } hover:opacity-80 transition-opacity`}
          >
            <Home size={24} className="mb-1" strokeWidth={isHome ? 2.5 : 2} />
          </button>
          <button
            onClick={() => {
              navigate('/calendar', { replace: false });
              // 같은 경로로 이동할 때도 스크롤이 실행되도록 강제 리렌더링
              window.dispatchEvent(new Event('calendar-navigate'));
            }}
            className={`flex flex-col items-center justify-center flex-1 h-full ${
              isCalendar ? 'text-gray-800' : 'text-gray-400'
            } hover:opacity-80 transition-opacity`}
          >
            <Calendar size={24} className="mb-1" strokeWidth={isCalendar ? 2.5 : 2} />
          </button>
          <button
            onClick={() => navigate('/review/select')}
            className={`flex flex-col items-center justify-center flex-1 h-full ${
              isReview ? 'text-gray-800' : 'text-gray-400'
            } hover:opacity-80 transition-opacity`}
          >
            <BarChart3 size={24} className="mb-1" strokeWidth={isReview ? 2.5 : 2} />
          </button>
        </nav>
      </footer>
    </div>
  );
}

