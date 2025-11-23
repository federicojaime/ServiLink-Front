// src/pages/onboarding/ContractorOnboarding.jsx - 12 Steps Complete Onboarding
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Check, User, Phone, Briefcase, Wrench,
  MapPin, Award, Clock, DollarSign, Camera, FileText,
  Shield, Upload, X
} from 'lucide-react';
import { onboardingService, configService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ContractorOnboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [portfolioImages, setPortfolioImages] = useState([]);
  const [formData, setFormData] = useState({
    // Paso 1: Información Personal
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
    cuil_cuit: '',
    fecha_nacimiento: '',
    genero: '',

    // Paso 2: Datos de Contacto
    telefono_principal: '',
    telefono_secundario: '',
    email: user?.email || '',
    whatsapp: '',
    whatsapp_business: false,

    // Paso 3: Datos Profesionales
    nombre_emprendimiento: '',
    anos_experiencia: 0,
    trabaja_con_equipo: false,
    tamano_equipo: 1,
    descripcion_equipo: '',

    // Paso 4: Rubros y Especialidades
    categorias: [],
    especialidades_por_categoria: {},
    otras_especialidades: '',

    // Paso 5: Zonas de Cobertura
    localidades: [],
    ciudad: '',
    provincia: '',
    direccion: '',
    codigo_postal: '',
    radio_cobertura: 15,
    tiene_movilidad: true,
    tipo_movilidad: '',

    // Paso 6: Certificaciones y Matrículas
    tiene_matricula: false,
    matricula_numero: '',
    matricula_entidad: '',
    matricula_estado: 'vigente',
    certificaciones: [],
    otras_certificaciones: '',

    // Paso 7: Disponibilidad
    dias_trabajo: [],
    horario_inicio_general: '08:00',
    horario_fin_general: '18:00',
    atiende_urgencias: false,
    tiempo_respuesta_horas: 24,
    dias_previo_aviso: 1,

    // Paso 8: Política de Precios
    politica_precios: 'por_hora',
    precio_fijo_servicio: '',
    tarifa_hora: 15000,
    tarifa_hora_urgencia: 20000,
    incluye_materiales: 'depende',
    politica_materiales: '',
    cobra_visita: false,
    precio_visita: 0,

    // Paso 9: Portfolio y Experiencia
    portfolio_urls: [],
    experiencia_descripcion: '',
    trabajos_destacados: '',
    clientes_importantes: '',

    // Paso 10: Métodos de Pago
    metodos_pago: [],
    acepta_tarjeta_debito: false,
    acepta_tarjeta_credito: false,
    acepta_mercadopago: false,
    alias_mercadopago: '',
    acepta_pagos_plataforma: true,
    politica_seña: false,
    porcentaje_seña: 0,

    // Paso 11: Descripción del Servicio
    descripcion_servicio: '',
    que_incluye: '',
    que_no_incluye: '',
    condiciones_especiales: '',

    // Paso 12: Términos y Condiciones
    acepta_terminos: false,
    acepta_codigo_conducta: false,
    acepta_politica_privacidad: false,
    selfie_url: '',
    dni_frente_url: '',
    dni_dorso_url: ''
  });

  useEffect(() => {
    loadCategories();
    loadSavedData();
  }, []);

  // Auto-save cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      saveToLocalStorage();
    }, 30000);
    return () => clearInterval(interval);
  }, [formData]);

  const loadCategories = async () => {
    try {
      const response = await configService.getCategories();
      if (response.success) {
        setCategories(response.data.categorias);
      }
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  };

  const loadSavedData = () => {
    const saved = localStorage.getItem('contractor_onboarding_draft');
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
    localStorage.setItem('contractor_onboarding_draft', JSON.stringify(formData));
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

  const handleDayScheduleChange = (day, isChecked) => {
    setFormData(prev => {
      const currentDays = [...(prev.dias_trabajo || [])];

      if (isChecked) {
        if (!currentDays.includes(day)) {
          return { ...prev, dias_trabajo: [...currentDays, day] };
        }
      } else {
        return { ...prev, dias_trabajo: currentDays.filter(d => d !== day) };
      }

      return prev;
    });
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'portfolio') {
          setPortfolioImages(prev => [...prev, reader.result]);
          setFormData(prev => ({
            ...prev,
            portfolio_urls: [...prev.portfolio_urls, reader.result]
          }));
        } else {
          setFormData(prev => ({
            ...prev,
            [type]: reader.result
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removePortfolioImage = (index) => {
    setPortfolioImages(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      portfolio_urls: prev.portfolio_urls.filter((_, i) => i !== index)
    }));
  };

  const validateStep = (step) => {
    switch(step) {
      case 1:
        return formData.nombre && formData.apellido && formData.cuil_cuit &&
               formData.fecha_nacimiento && formData.genero;
      case 2:
        return formData.telefono_principal && formData.email;
      case 3:
        return formData.nombre_emprendimiento && formData.anos_experiencia > 0;
      case 4:
        return formData.categorias.length > 0;
      case 5:
        return formData.ciudad && formData.provincia && formData.codigo_postal;
      case 7:
        return formData.dias_trabajo.length > 0;
      case 8:
        return formData.politica_precios &&
               (formData.politica_precios !== 'por_hora' || formData.tarifa_hora > 0);
      case 10:
        return formData.metodos_pago.length > 0;
      case 11:
        return formData.descripcion_servicio.length >= 50;
      case 12:
        return formData.acepta_terminos && formData.acepta_codigo_conducta &&
               formData.acepta_politica_privacidad;
      default:
        return true;
    }
  };

  const handleNextStep = async () => {
    if (!validateStep(currentStep)) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    saveToLocalStorage();

    if (currentStep < 12) {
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
      // Aquí se enviarían todos los datos al backend
      // Por ahora simulamos el envío exitoso
      console.log('Enviando datos completos:', formData);

      // Limpiar localStorage
      localStorage.removeItem('contractor_onboarding_draft');

      // Actualizar usuario
      updateUser({ ...user, onboarding_completado: true });

      alert('¡Registro completado exitosamente!');
      navigate('/contractor/dashboard');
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
                Paso 1: Información Personal
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Datos básicos para tu perfil profesional
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apellido <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CUIL/CUIT <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="cuil_cuit"
                value={formData.cuil_cuit}
                onChange={handleInputChange}
                placeholder="20-12345678-9"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Nacimiento <span className="text-red-500">*</span>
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Género <span className="text-red-500">*</span>
              </label>
              <select
                name="genero"
                value={formData.genero}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Seleccionar</option>
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="otro">Otro</option>
                <option value="prefiero_no_decir">Prefiero no decir</option>
              </select>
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
                Paso 2: Datos de Contacto
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                ¿Cómo pueden contactarte los clientes?
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono Principal <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="telefono_principal"
                value={formData.telefono_principal}
                onChange={handleInputChange}
                placeholder="11-1234-5678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono Secundario (opcional)
              </label>
              <input
                type="tel"
                name="telefono_secundario"
                value={formData.telefono_secundario}
                onChange={handleInputChange}
                placeholder="11-8765-4321"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                WhatsApp
              </label>
              <input
                type="tel"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleInputChange}
                placeholder="11-1234-5678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="whatsapp_business"
                checked={formData.whatsapp_business}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Tengo WhatsApp Business
              </label>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 3: Datos Profesionales
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Cuéntanos sobre tu trayectoria
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Emprendimiento <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nombre_emprendimiento"
                value={formData.nombre_emprendimiento}
                onChange={handleInputChange}
                placeholder="Ej: Electricidad Rodriguez"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Años de Experiencia <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="anos_experiencia"
                value={formData.anos_experiencia}
                onChange={handleInputChange}
                min="0"
                max="50"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="trabaja_con_equipo"
                checked={formData.trabaja_con_equipo}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Trabajo con equipo
              </label>
            </div>

            {formData.trabaja_con_equipo && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tamaño del equipo
                  </label>
                  <input
                    type="number"
                    name="tamano_equipo"
                    value={formData.tamano_equipo}
                    onChange={handleInputChange}
                    min="1"
                    max="50"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción del equipo
                  </label>
                  <textarea
                    name="descripcion_equipo"
                    value={formData.descripcion_equipo}
                    onChange={handleInputChange}
                    placeholder="Ej: 2 oficiales electricistas, 1 ayudante"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="2"
                  />
                </div>
              </>
            )}
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 4: Rubros y Especialidades
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Selecciona hasta 3 rubros principales
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rubros (máx. 3) <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
                {categories.map(category => (
                  <label key={category.id} className="flex items-center hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={formData.categorias.includes(category.id)}
                      onChange={() => handleMultiSelectChange('categorias', category.id)}
                      disabled={formData.categorias.length >= 3 && !formData.categorias.includes(category.id)}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{category.nombre}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Seleccionados: {formData.categorias.length}/3
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Otras Especialidades
              </label>
              <textarea
                name="otras_especialidades"
                value={formData.otras_especialidades}
                onChange={handleInputChange}
                placeholder="Ej: Instalaciones domóticas, Sistemas de seguridad"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 5: Zonas de Cobertura
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                ¿Dónde ofreces tus servicios?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ciudad <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="ciudad"
                  value={formData.ciudad}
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dirección Base
              </label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleInputChange}
                placeholder="Av. Rivadavia 5000"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código Postal <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="codigo_postal"
                value={formData.codigo_postal}
                onChange={handleInputChange}
                placeholder="C1414"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Radio de cobertura (km)
              </label>
              <input
                type="range"
                name="radio_cobertura"
                value={formData.radio_cobertura}
                onChange={handleInputChange}
                min="1"
                max="100"
                className="w-full"
              />
              <div className="flex justify-between text-sm text-gray-600">
                <span>1 km</span>
                <span className="font-medium text-blue-600">{formData.radio_cobertura} km</span>
                <span>100 km</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="tiene_movilidad"
                  checked={formData.tiene_movilidad}
                  onChange={handleInputChange}
                  className="mr-2 w-4 h-4"
                />
                <label className="text-sm text-gray-700">
                  Tengo movilidad propia
                </label>
              </div>

              {formData.tiene_movilidad && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de movilidad
                  </label>
                  <select
                    name="tipo_movilidad"
                    value={formData.tipo_movilidad}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Seleccionar</option>
                    <option value="auto">Auto</option>
                    <option value="moto">Moto</option>
                    <option value="camioneta">Camioneta</option>
                    <option value="furgon">Furgón</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 6: Certificaciones y Matrículas
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Agrega tus credenciales profesionales
              </p>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="tiene_matricula"
                checked={formData.tiene_matricula}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Tengo matrícula profesional
              </label>
            </div>

            {formData.tiene_matricula && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número de Matrícula
                  </label>
                  <input
                    type="text"
                    name="matricula_numero"
                    value={formData.matricula_numero}
                    onChange={handleInputChange}
                    placeholder="MAT-12345"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Entidad Emisora
                  </label>
                  <input
                    type="text"
                    name="matricula_entidad"
                    value={formData.matricula_entidad}
                    onChange={handleInputChange}
                    placeholder="Ej: COPIME, Colegio de Técnicos"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado de matrícula
                  </label>
                  <select
                    name="matricula_estado"
                    value={formData.matricula_estado}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="vigente">Vigente</option>
                    <option value="en_tramite">En trámite</option>
                    <option value="vencida">Vencida</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Otras certificaciones
              </label>
              <textarea
                name="otras_certificaciones"
                value={formData.otras_certificaciones}
                onChange={handleInputChange}
                placeholder="Ej: Certificado COPIME, Curso seguridad eléctrica, ISO 9001"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 7: Disponibilidad
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Define tus horarios de trabajo
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Días de trabajo <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(day => (
                  <label key={day} className="flex items-center hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={formData.dias_trabajo.includes(day.toLowerCase())}
                      onChange={(e) => handleDayScheduleChange(day.toLowerCase(), e.target.checked)}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{day}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Horario inicio (general)
                </label>
                <input
                  type="time"
                  name="horario_inicio_general"
                  value={formData.horario_inicio_general}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Horario fin (general)
                </label>
                <input
                  type="time"
                  name="horario_fin_general"
                  value={formData.horario_fin_general}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="atiende_urgencias"
                checked={formData.atiende_urgencias}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Atiendo urgencias 24/7
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tiempo de respuesta (horas)
              </label>
              <select
                name="tiempo_respuesta_horas"
                value={formData.tiempo_respuesta_horas}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1">1 hora</option>
                <option value="2">2 horas</option>
                <option value="4">4 horas</option>
                <option value="8">8 horas</option>
                <option value="24">24 horas</option>
                <option value="48">48 horas</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Días de previo aviso
              </label>
              <input
                type="number"
                name="dias_previo_aviso"
                value={formData.dias_previo_aviso}
                onChange={handleInputChange}
                min="0"
                max="7"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        );

      case 8:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 8: Política de Precios
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Define tu estructura de precios
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de tarifa <span className="text-red-500">*</span>
              </label>
              <select
                name="politica_precios"
                value={formData.politica_precios}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="precio_fijo">Precio fijo por servicio</option>
                <option value="por_hora">Por hora</option>
                <option value="presupuesto">Presupuesto personalizado</option>
              </select>
            </div>

            {formData.politica_precios === 'precio_fijo' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio fijo del servicio ($)
                </label>
                <input
                  type="number"
                  name="precio_fijo_servicio"
                  value={formData.precio_fijo_servicio}
                  onChange={handleInputChange}
                  min="1000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {formData.politica_precios === 'por_hora' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tarifa por hora ($)
                  </label>
                  <input
                    type="number"
                    name="tarifa_hora"
                    value={formData.tarifa_hora}
                    onChange={handleInputChange}
                    min="1000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tarifa por hora (urgencias) ($)
                  </label>
                  <input
                    type="number"
                    name="tarifa_hora_urgencia"
                    value={formData.tarifa_hora_urgencia}
                    onChange={handleInputChange}
                    min="1000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ¿Incluyes materiales?
              </label>
              <select
                name="incluye_materiales"
                value={formData.incluye_materiales}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="siempre">Sí, siempre incluidos</option>
                <option value="nunca">No, el cliente los compra</option>
                <option value="depende">Depende del trabajo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Política de materiales
              </label>
              <textarea
                name="politica_materiales"
                value={formData.politica_materiales}
                onChange={handleInputChange}
                placeholder="Ej: Materiales básicos incluidos, materiales especiales los compra el cliente"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="cobra_visita"
                checked={formData.cobra_visita}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Cobro visita técnica
              </label>
            </div>

            {formData.cobra_visita && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio visita técnica ($)
                </label>
                <input
                  type="number"
                  name="precio_visita"
                  value={formData.precio_visita}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
        );

      case 9:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 9: Portfolio y Experiencia
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Muestra tus mejores trabajos
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fotos de trabajos realizados
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleImageUpload(e, 'portfolio')}
                  className="hidden"
                  id="portfolio-upload"
                />
                <label htmlFor="portfolio-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Click para subir fotos
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG hasta 5MB
                  </p>
                </label>
              </div>

              {portfolioImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {portfolioImages.map((img, index) => (
                    <div key={index} className="relative">
                      <img
                        src={img}
                        alt={`Portfolio ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removePortfolioImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción de tu experiencia
              </label>
              <textarea
                name="experiencia_descripcion"
                value={formData.experiencia_descripcion}
                onChange={handleInputChange}
                placeholder="Cuéntanos sobre tu trayectoria profesional..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="4"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trabajos destacados
              </label>
              <textarea
                name="trabajos_destacados"
                value={formData.trabajos_destacados}
                onChange={handleInputChange}
                placeholder="Menciona tus proyectos más importantes..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Clientes importantes (opcional)
              </label>
              <textarea
                name="clientes_importantes"
                value={formData.clientes_importantes}
                onChange={handleInputChange}
                placeholder="Empresas o instituciones para las que trabajaste..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </div>
        );

      case 10:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 10: Métodos de Pago
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                ¿Cómo aceptas el pago?
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Métodos de pago aceptados <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'efectivo', label: 'Efectivo' },
                  { value: 'transferencia', label: 'Transferencia bancaria' },
                  { value: 'mercadopago', label: 'Mercado Pago' },
                  { value: 'debito', label: 'Tarjeta de débito' },
                  { value: 'credito', label: 'Tarjeta de crédito' }
                ].map(method => (
                  <label key={method.value} className="flex items-center hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={formData.metodos_pago.includes(method.value)}
                      onChange={() => handleMultiSelectChange('metodos_pago', method.value)}
                      className="mr-3 w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.metodos_pago.includes('mercadopago') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alias de Mercado Pago
                </label>
                <input
                  type="text"
                  name="alias_mercadopago"
                  value={formData.alias_mercadopago}
                  onChange={handleInputChange}
                  placeholder="tu.alias.mp"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div className="flex items-center">
              <input
                type="checkbox"
                name="acepta_pagos_plataforma"
                checked={formData.acepta_pagos_plataforma}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Acepto pagos a través de la plataforma
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="politica_seña"
                checked={formData.politica_seña}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label className="text-sm text-gray-700">
                Solicito seña al confirmar
              </label>
            </div>

            {formData.politica_seña && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Porcentaje de seña (%)
                </label>
                <input
                  type="number"
                  name="porcentaje_seña"
                  value={formData.porcentaje_seña}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
        );

      case 11:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 11: Descripción del Servicio
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Describe detalladamente tu servicio
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción general del servicio <span className="text-red-500">*</span>
              </label>
              <textarea
                name="descripcion_servicio"
                value={formData.descripcion_servicio}
                onChange={handleInputChange}
                placeholder="Describe qué servicios ofreces y cómo trabajas (mínimo 50 caracteres)..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="5"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.descripcion_servicio.length}/50 caracteres mínimos
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ¿Qué incluye tu servicio?
              </label>
              <textarea
                name="que_incluye"
                value={formData.que_incluye}
                onChange={handleInputChange}
                placeholder="Ej: Mano de obra, herramientas, garantía de 6 meses..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ¿Qué NO incluye tu servicio?
              </label>
              <textarea
                name="que_no_incluye"
                value={formData.que_no_incluye}
                onChange={handleInputChange}
                placeholder="Ej: Materiales especiales, trabajos en altura mayor a 3 metros..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Condiciones especiales
              </label>
              <textarea
                name="condiciones_especiales"
                value={formData.condiciones_especiales}
                onChange={handleInputChange}
                placeholder="Ej: Se requiere acceso vehicular, disponibilidad de electricidad..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </div>
        );

      case 12:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Paso 12: Verificación y Términos
              </h2>
              <p className="text-gray-600 text-sm mt-2">
                Último paso para activar tu cuenta
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Documentación de identidad
              </label>

              <div className="space-y-3">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'selfie_url')}
                    className="hidden"
                    id="selfie-upload"
                  />
                  <label htmlFor="selfie-upload" className="cursor-pointer flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Camera className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-700">Selfie con DNI</span>
                    </div>
                    {formData.selfie_url && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                  </label>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'dni_frente_url')}
                    className="hidden"
                    id="dni-frente-upload"
                  />
                  <label htmlFor="dni-frente-upload" className="cursor-pointer flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Camera className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-700">Foto DNI Frente</span>
                    </div>
                    {formData.dni_frente_url && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                  </label>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'dni_dorso_url')}
                    className="hidden"
                    id="dni-dorso-upload"
                  />
                  <label htmlFor="dni-dorso-upload" className="cursor-pointer flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Camera className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-700">Foto DNI Dorso</span>
                    </div>
                    {formData.dni_dorso_url && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 mt-6">
              <h3 className="font-medium text-blue-800 mb-3">
                Términos y Condiciones
              </h3>

              <div className="space-y-3">
                <label className="flex items-start">
                  <input
                    type="checkbox"
                    name="acepta_terminos"
                    checked={formData.acepta_terminos}
                    onChange={handleInputChange}
                    className="mr-2 mt-1 w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">
                    Acepto los <a href="#" className="text-blue-600 underline">términos y condiciones</a> de uso de la plataforma <span className="text-red-500">*</span>
                  </span>
                </label>

                <label className="flex items-start">
                  <input
                    type="checkbox"
                    name="acepta_codigo_conducta"
                    checked={formData.acepta_codigo_conducta}
                    onChange={handleInputChange}
                    className="mr-2 mt-1 w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">
                    Acepto el <a href="#" className="text-blue-600 underline">código de conducta profesional</a> <span className="text-red-500">*</span>
                  </span>
                </label>

                <label className="flex items-start">
                  <input
                    type="checkbox"
                    name="acepta_politica_privacidad"
                    checked={formData.acepta_politica_privacidad}
                    onChange={handleInputChange}
                    className="mr-2 mt-1 w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">
                    Acepto la <a href="#" className="text-blue-600 underline">política de privacidad</a> <span className="text-red-500">*</span>
                  </span>
                </label>
              </div>

              <p className="text-xs text-blue-700 mt-4">
                Al completar el registro, confirmas que toda la información proporcionada es verídica y te comprometes a mantenerla actualizada.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const totalSteps = 12;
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
          <div className="flex justify-between mt-4 overflow-x-auto pb-2">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
              <div
                key={step}
                className={`flex flex-col items-center min-w-[32px] ${
                  step === currentStep ? 'scale-110' : ''
                } transition-transform`}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium ${
                    step < currentStep
                      ? 'bg-green-500 text-white'
                      : step === currentStep
                      ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {step < currentStep ? <Check className="w-4 h-4" /> : step}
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
      </div>
    </div>
  );
};

export default ContractorOnboarding;
