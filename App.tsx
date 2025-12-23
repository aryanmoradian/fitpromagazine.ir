import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import Login from './components/Login';
import PublicSite from './components/PublicSite';
import { checkSession } from './services/storage';

type ViewState = 'public' | 'login' | 'dashboard' | 'editor';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('public');
  const [editId, setEditId] = useState<string | undefined>(undefined);

  // Simple Router
  const navigate = (target: string, id?: string) => {
    if (target === 'editor') {
      setEditId(id);
      setView('editor');
    } else if (target === 'dashboard') {
      setView('dashboard');
    } else if (target === 'login') {
      setView('login');
    } else if (target === 'home') {
      setView('public');
    }
  };

  const handleAdminAccess = () => {
    // In a real app with session cookies, this might involve an async check
    // but for this simulation, checkSession is sync via local storage
    if (checkSession()) {
      setView('dashboard');
    } else {
      setView('login');
    }
  };

  const renderView = () => {
    switch (view) {
      case 'public':
        return <PublicSite onNavigateAdmin={handleAdminAccess} />;
      
      case 'login':
        return <Login onLoginSuccess={() => setView('dashboard')} onNavigateHome={() => setView('public')} />;
      
      case 'dashboard':
        return checkSession() ? 
          <Dashboard onNavigate={navigate} /> : 
          <Login onLoginSuccess={() => setView('dashboard')} onNavigateHome={() => setView('public')} />;

      case 'editor':
        return checkSession() ? 
          <Editor articleId={editId} onNavigate={navigate} /> : 
          <Login onLoginSuccess={() => setView('dashboard')} onNavigateHome={() => setView('public')} />;
      
      default:
        return <PublicSite onNavigateAdmin={handleAdminAccess} />;
    }
  };

  return (
    <>
      {renderView()}
    </>
  );
};

export default App;