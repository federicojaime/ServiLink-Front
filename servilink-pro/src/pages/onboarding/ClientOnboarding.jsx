// src/pages/onboarding/ClientOnboarding.jsx - 4 Steps Client Onboarding
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Check, User, Phone, Home, CreditCard,
  Camera, Upload, X, Mail
} from 'lucide-react';
import { onboardingService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ClientOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Paso 1: Información Personal
    nombre_completo: user?.nombre || '',
    dni: '',
    fecha_nacimiento: '',
    genero: '',

    // Paso 2: Datos de Contacto
    telefono_movil: '',
    email: user?.email || '',
    preferencias_contacto: [],

    // Paso 3: Dirección del Servicio
    calle: '',
    numero: '',
    piso_depto: '',
    codigo_postal: '',
    localidad: '',
    provincia: '',

    // Paso 4: Datos de Acceso
    tipo_propiedad: '',
    otro_tipo_propiedad: '',
    requiere_coordinacion: false,
    datos_contacto_coordinacion: '',

    // Métodos de pago
    metodo_pago: '',
    datos_mercadopago: '',
    cuenta_bancaria: '',
    banco_digital: ''
  });

  useEffect(() => {
    loadSavedData();
  }, []);

  // Auto-save cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      saveToLocalStorage();
    }, 30000);
    return () => clearInterval(interval);
  }, [formData]);

  const loadSavedData = () => {
    const saved = localStorage.getItem('client_onboarding_draft');
    if (saved) {
      try {
        const parsedData = JSON.parse(saved);
        setFormData(prev => ({ ...prev, ...parsedData }));
      } catch (e) {
        console.error('Error loading saved data:', e);
      }
    }
  };

  const saveToLocalStorage = () => {
    localStorage.setItem('client_onboarding_draft', JSON.stringify(formData));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleMultiSelectChange = (name, value) => {
    setFormData(prev => {
      const currentValues = prev[name] || [];
      if (currentValues.includes(value)) {
        return {
          ...prev,
          [name]: currentValues.filter(v => v !== value)
        };
      } else {
        return {
          ...prev,
          [name]: [...currentValues, value]
        };
      }
    });
  };

  const validateStep = (step) => {
    switch(step) {
      case 1:
        return formData.nombre_completo && formData.dni &&
               formData.fecha_nacimiento && formData.genero;
      case 2:
        return formData.telefono_movil && formData.email &&
               formData.preferencias_contacto.length > 0;
      case 3:
        return formData.calle && formData.numero && formData.codigo_postal &&
               formData.localidad && formData.provincia;
      case 4:
        return formData.tipo_propiedad &&
               (formData.tipo_propiedad !== 'otro' || formData.otro_tipo_propiedad) &&
               (!formData.requiere_coordinacion || formData.datos_contacto_coordinacion);
      default:
        return true;
    }
  };

  const handleNextStep = async () => {
    if (!validateStep(currentStep)) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    saveToLocalStorage();

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    } else {
      // Último paso - enviar todo
      await submitOnboarding();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const submitOnboarding = async () => {
    setLoading(true);
    try {
      console.log('Enviando datos completos del cliente:', formData);

      // Simular envío al backend
      // const response = await onboardingService.clientComplete(formData);

      // Limpiar localStorage
      localStorage.removeItem('client_onboarding_draft');

      // Actualizar usuario
      updateUser({ ...user, onboarding_completado: true });

      alert('¡Registro completado exitosamente!');
      navigate('/client/dashboard');
    } catch (error) {
      console.error('Error en onboarding:', error);
      alert('Error completando el registro. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch(currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                📝 Paso 1: Información Personal
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Todos los campos son obligatorios
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre completo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nombre_completo"
                value={formData.nombre_completo}
                onChange={handleInputChange}
                placeholder="Juan Pérez"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                DNI <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="dni"
                value={formData.dni}
                onChange={handleInputChange}
                placeholder="12345678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de nacimiento <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="fecha_nacimiento"
                value={formData.fecha_nacimiento}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Género <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'masculino', label: 'Masculino' },
                  { value: 'femenino', label: 'Femenino' },
                  { value: 'otro', label: 'Otro' },
                  { value: 'prefiero_no_decir', label: 'Prefiero no decir' }
                ].map(option => (
                  <label key={option.value} className="flex items-center hover:bg-gray-50 p-2 rounded">
                    <input
                      type="radio"
                      name="genero"
                      value={option.value}
                      checked={formData.genero === option.value}
                      onChange={handleInputChange}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                📞 Paso 2: Datos de Contacto
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                ¿Cómo podemos comunicarnos contigo?
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono móvil <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="telefono_movil"
                value={formData.telefono_movil}
                onChange={handleInputChange}
                placeholder="11-1234-5678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="ejemplo@email.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ¿Cómo prefieres que te contactemos? <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'whatsapp', label: 'WhatsApp', icon: '💬' },
                  { value: 'llamada', label: 'Llamada telefónica', icon: '📞' },
                  { value: 'email', label: 'Email', icon: '📧' }
                ].map(option => (
                  <label key={option.value} className="flex items-center hover:bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <input
                      type="checkbox"
                      checked={formData.preferencias_contacto.includes(option.value)}
                      onChange={() => handleMultiSelectChange('preferencias_contacto', option.value)}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="mr-2 text-xl">{option.icon}</span>
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                🏠 Paso 3: Dirección del Servicio
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                ¿Dónde necesitas los servicios?
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Calle <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="calle"
                  value={formData.calle}
                  onChange={handleInputChange}
                  placeholder="Av. Corrientes"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="numero"
                  value={formData.numero}
                  onChange={handleInputChange}
                  placeholder="1234"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Piso/Depto (opcional)
              </label>
              <input
                type="text"
                name="piso_depto"
                value={formData.piso_depto}
                onChange={handleInputChange}
                placeholder="5° A"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código postal <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="codigo_postal"
                value={formData.codigo_postal}
                onChange={handleInputChange}
                placeholder="C1043"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Localidad <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="localidad"
                value={formData.localidad}
                onChange={handleInputChange}
                placeholder="CABA"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Provincia <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="provincia"
                value={formData.provincia}
                onChange={handleInputChange}
                placeholder="Buenos Aires"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                🔐 Paso 4: Datos de Acceso y Pago
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Información adicional para los servicios
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de propiedad <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'casa', label: '🏡 Casa' },
                  { value: 'departamento', label: '🏢 Departamento' },
                  { value: 'oficina', label: '💼 Oficina' },
                  { value: 'local_comercial', label: '🏪 Local comercial' },
                  { value: 'otro', label: '📍 Otro' }
                ].map(option => (
                  <label key={option.value} className="flex items-center hover:bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <input
                      type="radio"
                      name="tipo_propiedad"
                      value={option.value}
                      checked={formData.tipo_propiedad === option.value}
                      onChange={handleInputChange}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.tipo_propiedad === 'otro' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Especificar tipo de propiedad <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="otro_tipo_propiedad"
                  value={formData.otro_tipo_propiedad}
                  onChange={handleInputChange}
                  placeholder="Ej: Galpón, Cochera, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4">
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  name="requiere_coordinacion"
                  checked={formData.requiere_coordinacion}
                  onChange={handleInputChange}
                  className="mr-3 mt-1 w-4 h-4"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700 block">
                    ¿Hay que coordinar acceso con portero/administración?
                  </span>
                  <span className="text-xs text-gray-500">
                    Marca esta opción si el profesional necesita coordinación para ingresar
                  </span>
                </div>
              </label>

              {formData.requiere_coordinacion && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Datos de contacto para coordinación <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="datos_contacto_coordinacion"
                    value={formData.datos_contacto_coordinacion}
                    onChange={handleInputChange}
                    placeholder="Ej: Portería: 11-2345-6789, Horario 8-20hs"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="2"
                    required
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                💳 Método de pago preferido
              </label>
              <div className="space-y-2">
                {[
                  { value: 'mercadopago', label: 'Mercado Pago' },
                  { value: 'banco', label: 'Cuenta bancaria' },
                  { value: 'banco_digital', label: 'Banco digital (Ualá, Brubank, etc.)' },
                  { value: 'efectivo', label: 'Efectivo' }
                ].map(option => (
                  <label key={option.value} className="flex items-center hover:bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <input
                      type="radio"
                      name="metodo_pago"
                      value={option.value}
                      checked={formData.metodo_pago === option.value}
                      onChange={handleInputChange}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.metodo_pago === 'mercadopago' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alias o CVU de Mercado Pago (opcional)
                </label>
                <input
                  type="text"
                  name="datos_mercadopago"
                  value={formData.datos_mercadopago}
                  onChange={handleInputChange}
                  placeholder="tu.alias.mp"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {formData.metodo_pago === 'banco' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CBU/Alias bancario (opcional)
                </label>
                <input
                  type="text"
                  name="cuenta_bancaria"
                  value={formData.cuenta_bancaria}
                  onChange={handleInputChange}
                  placeholder="0123456789012345678901"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {formData.metodo_pago === 'banco_digital' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alias o CVU banco digital (opcional)
                </label>
                <input
                  type="text"
                  name="banco_digital"
                  value={formData.banco_digital}
                  onChange={handleInputChange}
                  placeholder="tu.alias.uala"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-8">
      {/* Header */}
      <div className="bg-red-600 h-16 w-full relative">
        {currentStep > 1 && (
          <button
            onClick={handlePrevStep}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-red-700 rounded-full p-2 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        )}
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white text-sm font-medium">
          Paso {currentStep} de {totalSteps}
        </div>
      </div>

      <div className="max-w-md mx-auto px-6 py-8">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-3">
            <span className="text-xs text-gray-600">Progreso del registro</span>
            <span className="text-xs font-medium text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="bg-gray-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
              <div
                key={step}
                className={`flex flex-col items-center ${
                  step === currentStep ? 'scale-110' : ''
                } transition-transform`}
              >
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium ${
                    step < currentStep
                      ? 'bg-green-500 text-white'
                      : step === currentStep
                      ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {step < currentStep ? <Check className="w-5 h-5" /> : step}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Auto-save indicator */}
        <div className="text-center mb-4">
          <p className="text-xs text-gray-500">
            💾 Tus datos se guardan automáticamente
          </p>
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          {renderStep()}
        </div>

        {/* Navigation buttons */}
        <div className="mt-6 space-y-3">
          <button
            onClick={handleNextStep}
            disabled={loading || !validateStep(currentStep)}
            className={`w-full py-4 rounded-xl font-medium text-lg transition-colors ${
              loading || !validateStep(currentStep)
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Procesando...
              </span>
            ) : currentStep === totalSteps ? (
              '✓ Completar Registro'
            ) : (
              `Continuar al Paso ${currentStep + 1}`
            )}
          </button>

          {currentStep > 1 && (
            <button
              onClick={handlePrevStep}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              ← Volver al Paso {currentStep - 1}
            </button>
          )}
        </div>

        {/* OAuth Options */}
        {currentStep === 1 && (
          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-50 text-gray-500">O continúa con</span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`}
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl shadow-sm bg-white hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-sm font-medium text-gray-700">Continuar con Google</span>
              </button>

              <button
                onClick={() => window.location.href = `${import.meta.env.VITE_API_URL}/auth/facebook`}
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl shadow-sm bg-white hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-3" fill="#1877F2" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span className="text-sm font-medium text-gray-700">Continuar con Facebook/Meta</span>
              </button>

              <button
                onClick={() => alert('Login con Apple próximamente disponible')}
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-xl shadow-sm bg-white hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-3" fill="#000000" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                </svg>
                <span className="text-sm font-medium text-gray-700">Continuar con Apple</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientOnboarding;
