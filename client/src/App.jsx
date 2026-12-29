import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Landing, { PublicHeader } from './pages/Landing'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/Users'
import AdminStores from './pages/admin/Stores'
import UserStores from './pages/user/Stores'
import UserProfile from './pages/user/Profile'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import SiteFooter from './components/SiteFooter'
import Layout from './components/Layout'
import Loading from './components/Loading'
import './ledger.css'

function Portal({ user, ratingStore, clearRatingStore }) {
  const [tab, setTab] = useState(user.role === 'USER' ? 'stores' : 'dashboard')
  function navigateTab(next) {
    setTab(next)
    window.scrollTo(0, 0)
  }

  return <Layout role={user.role} activeTab={tab} onTabChange={navigateTab}>
    {user.role === 'ADMIN' && <>
      {tab === 'dashboard' && <AdminDashboard onNavigate={navigateTab} />}
      {tab === 'users' && <AdminUsers />}
      {tab === 'stores' && <AdminStores />}
    </>}
    {user.role === 'STORE_OWNER' && tab === 'dashboard' && <OwnerDashboard />}
    {user.role === 'USER' && tab === 'stores' && <UserStores initialStore={ratingStore} onInitialStoreOpened={clearRatingStore} />}
    {tab === 'profile' && <UserProfile />}
  </Layout>
}

function MainContent() {
  const { user, loading } = useAuth()
  const [view, setView] = useState('home')
  const [directoryVisit, setDirectoryVisit] = useState(0)
  const [ratingStore, setRatingStore] = useState(null)

  function navigate(next, directory = false, storeId) {
    if (storeId) setRatingStore(storeId)
    setView(next)
    setDirectoryVisit(directory ? { area: typeof directory === 'string' ? directory : null } : null)
    if (!directory) window.scrollTo(0, 0)
  }

  function signedIn(account) {
    if (account?.role !== 'USER') setRatingStore(null)
    navigate('home')
  }

  if (loading) return <Loading text="Restoring session…" />
  if (user) return <Portal key={user.id} user={user} ratingStore={ratingStore} clearRatingStore={() => setRatingStore(null)} />

  return <div className="ledger-site">
    <PublicHeader onNavigate={navigate} />
    {view === 'home' ? <Landing onNavigate={navigate} directoryVisit={directoryVisit} /> :
      <main className="auth-layout site-wrap">
        <figure className="auth-photo">
          <img src="/stores/pagdandi.webp" alt="Pagdandi Bookstore and Coffee in Baner" />
          <figcaption><a href="https://lbb.in/pune/pagdandi-cafe-91c283/" target="_blank" rel="noreferrer">Pagdandi, Baner · Photo via LBB ↗</a></figcaption>
        </figure>
        <div className="auth-form">
          {view === 'login' ? <Login onSuccess={signedIn} onSwitchToRegister={() => navigate('register')} /> :
            <Register onSuccess={signedIn} onSwitchToLogin={() => navigate('login')} />}
        </div>
      </main>}
    <SiteFooter onExplore={() => navigate('home', 'All areas')} onArea={area => navigate('home', area)} onAccount={() => navigate('login')} accountLabel="Sign in" />
  </div>
}

export default function App() {
  return <ThemeProvider><AuthProvider><MainContent /></AuthProvider></ThemeProvider>
}
