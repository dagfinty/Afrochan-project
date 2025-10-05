import { useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { CreateStamp } from './pages/CreateStamp';
import { StampDocument } from './pages/StampDocument';
import { VerifyDocument } from './pages/VerifyDocument';

type Page = 'create' | 'stamp' | 'verify';

type ToastState = {
  message: string;
  type: 'success' | 'error';
} | null;

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('create');
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex flex-col">
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        {currentPage === 'create' && <CreateStamp onShowToast={showToast} />}
        {currentPage === 'stamp' && <StampDocument onShowToast={showToast} />}
        {currentPage === 'verify' && <VerifyDocument onShowToast={showToast} />}
      </main>

      <Footer />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
    </div>
  );
}

export default App;
