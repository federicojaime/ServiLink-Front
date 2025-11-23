import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';

const SelectUserType = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Obtener si viene de OAuth
  const fromOAuth = location.state?.fromOAuth || false;

  const handleSelectType = async (userType) => {
    setLoading(true);
    setError(null);

    try {
      console.log('Seleccionando tipo de usuario:', userType);

      // Intentar actualizar en el backend
      try {
        const response = await authService.updateUserType(userType);
        console.log('Respuesta del backend:', response);

        if (response.success && response.data && response.data.user) {
          // Actualizar con los datos del backend
          updateUser(response.data.user);
          console.log('Usuario actualizado desde backend:', response.data.user);
        } else {
          throw new Error('Backend no devolvió usuario actualizado');
        }
      } catch (backendError) {
        console.warn('Error actualizando en backend, usando actualización local:', backendError);

        // Si falla el backend, actualizar localmente
        const updatedUser = {
          ...user,
          tipo_usuario: userType,
          tipo_usuario_id: userType === 'cliente' ? 1 : 2,
          rol: userType
        };

        localStorage.setItem('user', JSON.stringify(updatedUser));
        updateUser(updatedUser);
        console.log('Usuario actualizado localmente:', updatedUser);
      }

      // Redirigir al dashboard correspondiente
      if (userType === 'cliente') {
        navigate('/client/dashboard', { replace: true });
      } else {
        navigate('/contractor/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('Error al seleccionar tipo de usuario:', error);
      setError('Error al seleccionar el tipo de usuario. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header rojo */}
      <div className="bg-red-600 h-16 w-full"></div>

      <div className="max-w-md mx-auto px-6 py-12">
        {/* Título */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            <span className="text-blue-600">ServiLink Pro</span>
          </h1>
          <p className="text-gray-600 mt-4">
            {fromOAuth ? '¡Bienvenido! ' : ''}Selecciona cómo quieres usar la plataforma
          </p>
        </div>

        {/* Cards de selección */}
        <div className="space-y-6">
          {/* Card Cliente */}
          <button
            onClick={() => handleSelectType('cliente')}
            disabled={loading}
            className="w-full bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <User className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Soy Cliente
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Necesito contratar un servicio
              </p>
            </div>
          </button>

          {/* Card Contratista */}
          <button
            onClick={() => handleSelectType('contratista')}
            disabled={loading}
            className="w-full bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Wrench className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Soy Contratista
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Quiero ofrecer mis servicios
              </p>
            </div>
          </button>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600 text-center">{error}</p>
          </div>
        )}

        {loading && (
          <div className="text-center mt-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Guardando...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectUserType;
