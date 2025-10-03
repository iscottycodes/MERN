import React, { useState } from 'react';
import UserForm from './components/UserForm';
import UserList from './components/UserList';
import './App.css';

function App() {
  const [newUser, setNewUser] = useState(null);

  const handleUserAdded = (user) => {
    setNewUser(user);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚗 User Info Manager</h1>
        <p>A MERN Stack Application</p>
      </header>
      
      <main className="App-main">
        <UserForm onUserAdded={handleUserAdded} />
        <UserList newUser={newUser} />
      </main>
      
      <footer className="App-footer">
        <p>Built with ❤️ using MERN Stack</p>
      </footer>
    </div>
  );
}

export default App;
