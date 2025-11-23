// src/context/AuthContext.jsx - Versión sin bucles infinitos
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};
 
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Verificar si hay usuario logueado al cargar la app
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user');

      console.log('=== checkAuth ejecutándose ===');
      console.log('Tiene token:', !!token);
      console.log('Tiene savedUser:', !!savedUser);
      console.log('savedUser value:', savedUser);

      // Si tenemos token, intentar autenticar
      if (token) {
        // Si hay usuario guardado, usarlo temporalmente
        if (savedUser && savedUser !== 'undefined') {
          try {
            const userData = JSON.parse(savedUser);
            setUser(userData);
            setIsAuthenticated(true);
            console.log('Usuario cargado desde localStorage:', userData);
          } catch (e) {
            console.error('Error parseando usuario guardado:', e);
          }
        }

        // Intentar obtener el perfil actualizado del servidor
        try {
          console.log('Obteniendo perfil del servidor...');
          const profileResponse = await authService.getProfile();
          console.log('Respuesta de getProfile en checkAuth:', profileResponse);

          if (profileResponse.success && profileResponse.data && profileResponse.data.user) {
            const updatedUser = profileResponse.data.user;
            console.log('Usuario actualizado del servidor:', updatedUser);
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setIsAuthenticated(true);
          } else {
            // El backend respondió pero sin datos del usuario
            console.warn('Backend respondió sin datos de usuario');
            // Si ya teníamos un usuario guardado, mantenerlo
            if (savedUser && savedUser !== 'undefined') {
              console.log('Manteniendo sesión con usuario guardado');
              setIsAuthenticated(true);
            } else {
              // Si no hay datos de usuario en ningún lado, marcar como no autenticado
              // pero NO hacer logout porque los tokens son válidos
              console.warn('No hay datos de usuario disponibles');
              setIsAuthenticated(false);
            }
          }
        } catch (error) {
          console.warn('Error obteniendo perfil en checkAuth:', error);
          // Si falla pero tenemos un usuario guardado, mantener la sesión
          if (savedUser && savedUser !== 'undefined') {
            console.log('Manteniendo sesión con usuario guardado');
            setIsAuthenticated(true);
          } else {
            // Si no hay usuario guardado y falla el perfil, mantener tokens pero no autenticar
            console.warn('No hay usuario guardado y falló getProfile');
            setIsAuthenticated(false);
          }
        }
      } else {
        console.log('No hay token, usuario no autenticado');
      }
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      silentLogout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      
      const response = await authService.login(email, password);
      
      if (response.success) {
        const { user: userData, tokens } = response.data;
        
        // Guardar tokens y usuario en localStorage
        localStorage.setItem('access_token', tokens.access_token);
        localStorage.setItem('refresh_token', tokens.refresh_token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Actualizar estado
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true, user: userData };
      } else {
        throw new Error(response.message || 'Error en el login');
      }
    } catch (error) {
      console.error('Error en login:', error);
      
      let errorMessage = 'Error al iniciar sesión';
      
      if (error.response?.status === 401) {
        errorMessage = 'Email o contraseña incorrectos';
      } else if (error.response?.status === 404) {
        errorMessage = 'Usuario no encontrado';
      } else if (error.response?.status === 422) {
        errorMessage = 'Datos inválidos. Verifica tu email y contraseña';
      } else if (error.response?.status === 429) {
        errorMessage = 'Demasiados intentos. Espera unos minutos';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Error del servidor. Inténtalo más tarde';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message && !error.message.includes('Network Error')) {
        errorMessage = error.message;
      } else if (!navigator.onLine) {
        errorMessage = 'Sin conexión a internet';
      }
      
      return { 
        success: false, 
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      
      const response = await authService.register(userData);
      
      if (response.success) {
        return { success: true, message: response.message };
      } else {
        throw new Error(response.message || 'Error en el registro');
      }
    } catch (error) {
      console.error('Error en registro:', error);
      
      let errorMessage = 'Error al registrarse';
      
      if (error.response?.status === 409) {
        errorMessage = 'El email ya está registrado';
      } else if (error.response?.status === 422) {
        errorMessage = 'Datos inválidos. Verifica todos los campos';
      } else if (error.response?.status === 429) {
        errorMessage = 'Demasiados intentos. Espera unos minutos';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Error del servidor. Inténtalo más tarde';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message && !error.message.includes('Network Error')) {
        errorMessage = error.message;
      } else if (!navigator.onLine) {
        errorMessage = 'Sin conexión a internet';
      }
      
      return { 
        success: false, 
        message: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  const silentLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Función para refrescar el perfil del usuario
  const refreshProfile = async () => {
    try {
      const response = await authService.getProfile();
      if (response.success) {
        const updatedUser = response.data.user;
        updateUser(updatedUser);
        return { success: true, user: updatedUser };
      }
    } catch (error) {
      console.error('Error refrescando perfil:', error);
      return { success: false, message: 'Error al actualizar perfil' };
    }
  };

  const loginWithOAuth = async (accessToken, refreshToken) => {
    try {
      setLoading(true);

      console.log('=== loginWithOAuth iniciado ===');
      console.log('Access Token recibido:', accessToken ? 'Sí' : 'No');
      console.log('Refresh Token recibido:', refreshToken ? 'Sí' : 'No');

      // Guardar tokens
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);

      console.log('Tokens guardados en localStorage');
      console.log('Llamando a authService.getProfile()...');

      // Obtener datos del usuario
      const response = await authService.getProfile();

      console.log('Respuesta de getProfile:', response);

      if (response.success) {
        const userData = response.data.user;

        console.log('Datos del usuario obtenidos:', userData);
        console.log('🔴 TIPO DE USUARIO:', userData.tipo_usuario);
        console.log('🔴 TIPO DE USUARIO ID:', userData.tipo_usuario_id);
        console.log('🔴 ROL:', userData.rol);

        // Guardar usuario
        localStorage.setItem('user', JSON.stringify(userData));

        // Actualizar estado
        setUser(userData);
        setIsAuthenticated(true);

        console.log('✅ Usuario guardado y autenticado correctamente');
        console.log('✅ Debería ir a:',
          userData.tipo_usuario === 'contratista' || userData.tipo_usuario_id === 2
            ? 'CONTRACTOR DASHBOARD'
            : 'CLIENT DASHBOARD'
        );

        return { success: true, user: userData };
      } else {
        throw new Error(response.message || 'Error al obtener datos del usuario');
      }
    } catch (error) {
      console.error('=== Error en loginWithOAuth ===');
      console.error('Error completo:', error);
      console.error('Error response:', error.response);
      console.error('Error message:', error.message);

      // NO limpiar tokens inmediatamente, puede ser un error temporal
      // Solo registrar el error

      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al procesar login OAuth'
      };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    checkAuth,
    refreshProfile,
    loginWithOAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};