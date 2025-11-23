import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser, setIsAuthenticated } = useAuth();
  const [status, setStatus] = useState('Procesando autenticación...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log('=== OAuth Callback Iniciado ===');
        console.log('URL completa:', window.location.href);

        // Obtener TODOS los parámetros de la URL
        const accessToken = searchParams.get('access_token');
        const refreshToken = searchParams.get('refresh_token');
        const expiresIn = searchParams.get('expires_in');
        const userId = searchParams.get('user_id');
        const userName = searchParams.get('user_name');
        const userEmail = searchParams.get('user_email');
        const tipoUsuario = searchParams.get('tipo_usuario');
        const tipoUsuarioId = searchParams.get('tipo_usuario_id');
        const errorParam = searchParams.get('error');
        const errorMessage = searchParams.get('message');

        console.log('📦 Parámetros recibidos:', {
          accessToken: accessToken ? '✅' : '❌',
          refreshToken: refreshToken ? '✅' : '❌',
          expiresIn,
          userId,
          userName: decodeURIComponent(userName || ''),
          userEmail: decodeURIComponent(userEmail || ''),
          tipoUsuario,
          tipoUsuarioId,
          error: errorParam,
          message: errorMessage
        });

        // Verificar si hubo error
        if (errorParam) {
          const message = errorMessage || errorParam || 'Error en la autenticación';
          setError(message);
          setStatus('Error al iniciar sesión');
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        // Verificar que tenemos los tokens
        if (!accessToken || !refreshToken) {
          console.error('❌ No se recibieron los tokens');
          setError('No se recibieron los tokens de autenticación');
          setStatus('Error al iniciar sesión');
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        console.log('✅ Tokens recibidos correctamente');
        setStatus('Guardando tokens...');

        // 1. GUARDAR TOKENS en localStorage
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('token_expires_at', Date.now() + (parseInt(expiresIn || 3600) * 1000));

        console.log('✅ Tokens guardados en localStorage');

        // 2. CONSTRUIR objeto de usuario
        const user = {
          id: userId,
          nombre: decodeURIComponent(userName || ''),
          email: decodeURIComponent(userEmail || ''),
          tipo_usuario: tipoUsuario || null,
          tipo_usuario_id: tipoUsuarioId ? parseInt(tipoUsuarioId) : null,
          onboarding_completado: false // Por defecto
        };

        console.log('👤 Usuario construido:', user);

        // 3. GUARDAR usuario en localStorage
        localStorage.setItem('user', JSON.stringify(user));
        console.log('✅ Usuario guardado en localStorage');

        // 4. ACTUALIZAR contexto de autenticación
        setUser(user);
        setIsAuthenticated(true);
        console.log('✅ Contexto actualizado');

        setStatus('¡Login exitoso! Redirigiendo...');

        // 5. DETERMINAR A DÓNDE REDIRIGIR
        let redirectUrl = '/select-user-type'; // Por defecto

        if (user.tipo_usuario_id === 1 || user.tipo_usuario === 'cliente') {
          redirectUrl = '/client/dashboard';
          console.log('→ Redirigiendo a CLIENTE dashboard');
        } else if (user.tipo_usuario_id === 2 || user.tipo_usuario === 'contratista') {
          redirectUrl = '/contractor/dashboard';
          console.log('→ Redirigiendo a CONTRATISTA dashboard');
        } else {
          console.log('→ No hay tipo de usuario, redirigiendo a selección');
        }

        console.log('🎯 Redirección final:', redirectUrl);

        // 6. REDIRIGIR (con un pequeño delay para que veas el mensaje)
        setTimeout(() => {
          navigate(redirectUrl, { replace: true });
          // Forzar recarga para que el contexto se actualice
          window.location.reload();
        }, 1500);

      } catch (err) {
        console.error('❌ Error en callback OAuth:', err);
        setError(err.message || 'Error al procesar la autenticación');
        setStatus('Error al iniciar sesión');
        setTimeout(() => navigate('/'), 3000);
      }
    };

    handleCallback();
  }, [searchParams, navigate, setUser, setIsAuthenticated]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
      <div className="max-w-md w-full px-6">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Logo/Título */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">
              <span className="text-blue-600">ServiLink Pro</span>
            </h1>
          </div>

          {/* Spinner de carga */}
          {!error && (
            <div className="flex justify-center mb-6">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Ícono de error */}
          {error && (
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-red-100 p-3">
                <svg className="w-12 h-12 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          )}

          {/* Mensaje de estado */}
          <div className="text-center">
            <p className={`text-lg font-medium mb-2 ${error ? 'text-red-600' : 'text-gray-800'}`}>
              {status}
            </p>

            {error && (
              <p className="mt-4 text-sm text-gray-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            {!error && (
              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <p>✅ Tokens recibidos</p>
                <p>✅ Guardando en localStorage</p>
                <p>✅ Actualizando sesión</p>
              </div>
            )}

            <p className="mt-6 text-sm text-gray-500">
              {error ? 'Redirigiendo al inicio...' : 'Redirigiendo a tu dashboard...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OAuthCallback;
