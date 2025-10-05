import { Stamp as StampIcon } from 'lucide-react';

type HeaderProps = {
  currentPage: 'create' | 'stamp' | 'verify';
  onNavigate: (page: 'create' | 'stamp' | 'verify') => void;
};

export function Header({ currentPage, onNavigate }: HeaderProps) {
  return (
    <header className="bg-[#0D0D0D] border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#FACC15] to-[#10B981] rounded-lg flex items-center justify-center">
              <StampIcon className="w-6 h-6 text-[#0D0D0D]" />
            </div>
            <span className="text-2xl font-bold text-white">DocuVerifyX</span>
          </div>

          <nav className="flex space-x-1">
            <button
              onClick={() => onNavigate('create')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                currentPage === 'create'
                  ? 'bg-[#FACC15] text-[#0D0D0D]'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Create
            </button>
            <button
              onClick={() => onNavigate('stamp')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                currentPage === 'stamp'
                  ? 'bg-[#FACC15] text-[#0D0D0D]'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Stamp
            </button>
            <button
              onClick={() => onNavigate('verify')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                currentPage === 'verify'
                  ? 'bg-[#FACC15] text-[#0D0D0D]'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Verify
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
