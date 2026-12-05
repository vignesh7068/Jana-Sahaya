import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('janasahay_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [savedSchemes, setSavedSchemes] = useState(() => {
    try {
      const saved = localStorage.getItem('janasahay_saved_schemes');
      return saved ? JSON.parse(saved) : ['SCH-KA-001', 'SCH-KA-006', 'SCH-CEN-006'];
    } catch {
      return ['SCH-KA-001', 'SCH-KA-006', 'SCH-CEN-006'];
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('janasahay_user', JSON.stringify(user));
      if (user.savedSchemes && user.savedSchemes.length > 0) {
        setSavedSchemes(user.savedSchemes);
      }
    } else {
      localStorage.removeItem('janasahay_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('janasahay_saved_schemes', JSON.stringify(savedSchemes));
  }, [savedSchemes]);

  const login = async (email, password) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.user.savedSchemes) setSavedSchemes(data.user.savedSchemes);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Login failed.' };
      }
    } catch (err) {
      // Fallback offline demo login
      if (email.toLowerCase().includes('admin') || password.includes('Admin')) {
        const adminUser = {
          id: 'USR-002',
          name: 'Prof. S. R. Narayan',
          email: 'admin@janasahay.gov.in',
          role: 'admin',
          state: 'Karnataka',
          occupation: 'employed',
          savedSchemes: []
        };
        setUser(adminUser);
        return { success: true, message: 'Logged in as Demo Admin.' };
      } else {
        const citizenUser = {
          id: 'USR-001',
          name: 'Kiran Kumar',
          email: email || 'citizen@janasahay.gov.in',
          role: 'citizen',
          state: 'Karnataka',
          occupation: 'student',
          savedSchemes: savedSchemes
        };
        setUser(citizenUser);
        return { success: true, message: 'Logged in as Demo Citizen.' };
      }
    }
  };

  const register = async (formData) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Registration failed.' };
      }
    } catch (err) {
      // Offline fallback
      const newUser = {
        id: `USR-${Date.now().toString().slice(-4)}`,
        name: formData.name,
        email: formData.email,
        role: 'citizen',
        state: formData.state || 'Karnataka',
        occupation: formData.occupation || 'student',
        savedSchemes: []
      };
      setUser(newUser);
      return { success: true, message: 'Registered demo account successfully.' };
    }
  };

  const logout = () => {
    setUser(null);
  };

  const demoLogin = (role = 'citizen') => {
    if (role === 'admin') {
      const adminUser = {
        id: 'USR-002',
        name: 'Prof. S. R. Narayan',
        email: 'admin@janasahay.gov.in',
        role: 'admin',
        state: 'Karnataka',
        occupation: 'employed',
        savedSchemes: []
      };
      setUser(adminUser);
    } else {
      const citizenUser = {
        id: 'USR-001',
        name: 'Kiran Kumar',
        email: 'citizen@janasahay.gov.in',
        role: 'citizen',
        state: 'Karnataka',
        occupation: 'student',
        savedSchemes: savedSchemes
      };
      setUser(citizenUser);
    }
  };

  const toggleSaveScheme = async (schemeId) => {
    let updated;
    const isSaved = savedSchemes.includes(schemeId);
    if (isSaved) {
      updated = savedSchemes.filter(id => id !== schemeId);
    } else {
      updated = [...savedSchemes, schemeId];
    }
    setSavedSchemes(updated);

    if (user) {
      setUser(prev => ({ ...prev, savedSchemes: updated }));
      try {
        await fetch('http://localhost:5000/api/auth/toggle-save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, schemeId })
        });
      } catch (e) {
        // Local state already updated
      }
    }
    return !isSaved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        savedSchemes,
        login,
        register,
        logout,
        demoLogin,
        toggleSaveScheme,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
