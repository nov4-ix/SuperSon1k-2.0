import { Outlet } from 'react-router-dom'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { useAuth } from './hooks/useAuth'
import { AuthModal } from './components/Auth/AuthModal'

export function App() {
  const { isAuthenticated, showAuthModal, setShowAuthModal } = useAuth()

  return (
    <div className="min-h-screen bg-[#0A0C10] text-white">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>

      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  )
}

export default App
