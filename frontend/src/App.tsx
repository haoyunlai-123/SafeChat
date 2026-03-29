import { useState } from 'react';
import { WebSocketProvider } from './services/WebSocketService';
import Login from './components/Login';
import ChatRoom from './components/ChatRoom';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  const handleLoginSuccess = (nickname: string) => {
    setIsLoggedIn(true);
    setCurrentUser(nickname);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
  };

  return (
    <WebSocketProvider>
      {isLoggedIn ? (
        <ChatRoom currentUser={currentUser} onLogout={handleLogout} />
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </WebSocketProvider>
  );
}

export default App;