import React from 'react';
import { SessionProvider } from './context/SessionContext';
import { NotificationProvider } from './context/NotificationContext';
import AppRouter from './components/AppRouter';
import InstallPrompt from './components/InstallPrompt';
import NotificationContainer from './components/NotificationContainer';

function App() {
  return (
    <div className="App">
      <NotificationProvider>
        <SessionProvider>
          <AppRouter />
          <InstallPrompt />
          <NotificationContainer />
        </SessionProvider>
      </NotificationProvider>
    </div>
  );
}

export default App;