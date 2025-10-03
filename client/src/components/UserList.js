import React, { useState, useEffect } from 'react';
import './UserList.css';

const UserList = ({ newUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/users');
      
      if (response.ok) {
        const userData = await response.json();
        setUsers(userData);
        setError('');
      } else {
        setError('Failed to load users');
      }
    } catch (error) {
      setError('Network error! Please check if the server is running.');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUser = async (userId, updatedData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUsers(prev => prev.map(user => 
          user._id === userId ? updatedUser : user
        ));
        setEditingUser(null);
        return true;
      } else {
        const error = await response.json();
        console.error('Update error:', error.message);
        return false;
      }
    } catch (error) {
      console.error('Network error:', error);
      return false;
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setUsers(prev => prev.filter(user => user._id !== userId));
          alert('User deleted successfully! 🗑️');
        } else {
          const error = await response.json();
          alert(`Error deleting user: ${error.message}`);
        }
      } catch (error) {
        console.error('Network error:', error);
        alert('Network error! Please try again.');
      }
    }
  };

  useEffect(() => {
    if (newUser) {
      setUsers(prev => [newUser, ...prev]);
    }
  }, [newUser]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.car.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.favoriteColor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.age.toString().includes(searchTerm)
  );

  const EditUserForm = ({ user, onSave, onCancel }) => {
    const [editData, setEditData] = useState({
      name: user.name,
      age: user.age,
      car: user.car,
      favoriteColor: user.favoriteColor
    });

    const handleEditSubmit = async (e) => {
      e.preventDefault();
      const success = await onSave(user._id, editData);
      if (success) {
        alert('User updated successfully! ✨');
      } else {
        alert('Error updating user. Please try again.');
      }
    };

    return (
      <div className="edit-form-overlay">
        <div className="edit-form">
          <h3>Edit User</h3>
          <form onSubmit={handleEditSubmit}>
            <div className="form-group">
              <label htmlFor={`edit-name-${user._id}`}>Name:</label>
              <input
                type="text"
                id={`edit-name-${user._id}`}
                value={editData.name}
                onChange={(e) => setEditData(prev => ({...prev, name: e.target.value}))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor={`edit-age-${user._id}`}>Age:</label>
              <input
                type="number"
                id={`edit-age-${user._id}`}
                value={editData.age}
                onChange={(e) => setEditData(prev => ({...prev, age: e.target.value}))}
                min="1"
                max="120"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor={`edit-car-${user._id}`}>Car:</label>
              <input
                type="text"
                id={`edit-car-${user._id}`}
                value={editData.car}
                onChange={(e) => setEditData(prev => ({...prev, car: e.target.value}))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor={`edit-color-${user._id}`}>Favorite Color:</label>
              <input
                type="text"
                id={`edit-color-${user._id}`}
                value={editData.favoriteColor}
                onChange={(e) => setEditData(prev => ({...prev, favoriteColor: e.target.value}))}
                required
              />
            </div>
            <div className="edit-buttons">
              <button type="submit" className="save-btn">Save</button>
              <button type="button" onClick={onCancel} className="cancel-btn">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="user-list-container">
        <h2>User List</h2>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-list-container">
        <h2>User List</h2>
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchUsers} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-list-container">
      <h2>All Users ({filteredUsers.length})</h2>
      
      {/* Search Bar */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search users by name, car, color, or age..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>
      
      {filteredUsers.length === 0 && users.length > 0 ? (
        <div className="no-users">
          <p>No users match your search criteria. Try a different search! 🔍</p>
        </div>
      ) : users.length === 0 ? (
        <div className="no-users">
          <p>No users found. Be the first to add one! 🎯</p>
        </div>
      ) : (
        <div className="users-grid">
          {filteredUsers.map((user) => (
            <div key={user._id} className="user-card">
              <div className="user-header">
                <h3>{user.name}</h3>
                <span className="age-badge">Age: {user.age}</span>
              </div>
              
              <div className="user-details">
                <div className="detail-item">
                  <span className="label">🚗 Car:</span>
                  <span className="value">{user.car}</span>
                </div>
                
                <div className="detail-item">
                  <span className="label">🎨 Favorite Color:</span>
                  <span className="value">{user.favoriteColor}</span>
                </div>
                
                <div className="detail-item">
                  <span className="label">📅 Added:</span>
                  <span className="value">{formatDate(user.createdAt)}</span>
                </div>
              </div>
              
              <div className="user-actions">
                <button 
                  onClick={() => setEditingUser(user)}
                  className="edit-btn"
                  title="Edit User"
                >
                  ✏️ Edit
                </button>
                <button 
                  onClick={() => deleteUser(user._id)}
                  className="delete-btn"
                  title="Delete User"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Edit Form Overlay */}
      {editingUser && (
        <EditUserForm
          user={editingUser}
          onSave={updateUser}
          onCancel={() => setEditingUser(null)}
        />
      )}
    </div>
  );
};

export default UserList;
