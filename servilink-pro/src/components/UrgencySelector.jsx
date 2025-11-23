// src/components/UrgencySelector.jsx
import React, { useState, useEffect } from 'react';
import { Clock, Zap, Calendar, FileText } from 'lucide-react';

const UrgencySelector = ({ onChange, selectedUrgencia }) => {
  const [urgencias, setUrgencias] = useState([]);
  const [selected, setSelected] = useState(selectedUrgencia || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Iconos para cada tipo de urgencia
  const iconMap = {
    'urgente': Clock,
    'rapido': Zap,
    'programado': Calendar,
    'presupuesto': FileText
  };

  const colorMap = {
    'urgente': 'border-red-500 bg-red-50 hover:bg-red-100',
    'rapido': 'border-orange-500 bg-orange-50 hover:bg-orange-100',
    'programado': 'border-blue-500 bg-blue-50 hover:bg-blue-100',
    'presupuesto': 'border-gray-500 bg-gray-50 hover:bg-gray-100'
  };

  const selectedColorMap = {
    'urgente': 'border-red-500 bg-red-100',
    'rapido': 'border-orange-500 bg-orange-100',
    'programado': 'border-blue-500 bg-blue-100',
    'presupuesto': 'border-gray-500 bg-gray-100'
  };

  useEffect(() => {
    fetchUrgencias();
  }, []);

  const fetchUrgencias = async () => {
    try {
      setLoading(true);

      // Simulación de datos si el endpoint no está disponible
      // TODO: Reemplazar con la llamada real a la API
      const mockData = [
        {
          id: 1,
          codigo: 'urgente',
          nombre: 'Urgente (hoy mismo)',
          descripcion: 'Servicio urgente para el día de hoy',
          tiempo_respuesta_horas: 2,
          multiplicador_precio: 1.80,
          icono: '⏰'
        },
        {
          id: 2,
          codigo: 'rapido',
          nombre: 'Lo antes posible',
          descripcion: 'Servicio en los próximos 2 días',
          tiempo_respuesta_horas: 48,
          multiplicador_precio: 1.50,
          icono: '🚀'
        },
        {
          id: 3,
          codigo: 'programado',
          nombre: 'Puedo programar',
          descripcion: 'Servicio programado para la próxima semana',
          tiempo_respuesta_horas: 168,
          multiplicador_precio: 1.00,
          icono: '📅'
        },
        {
          id: 4,
          codigo: 'presupuesto',
          nombre: 'Solo presupuesto',
          descripcion: 'Solo requiero un presupuesto',
          tiempo_respuesta_horas: null,
          multiplicador_precio: 0.00,
          icono: '📋'
        }
      ];

      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 500));

      setUrgencias(mockData);
      setError(null);
    } catch (err) {
      console.error('Error fetching urgencias:', err);
      setError('Error al cargar opciones de urgencia');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (urgencia) => {
    setSelected(urgencia.id);
    onChange(urgencia);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchUrgencias}
          className="mt-2 text-red-700 underline text-sm"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="urgency-selector">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        ¿Cuándo necesitas el servicio?
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Selecciona la urgencia de tu solicitud
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {urgencias.map((urgencia) => {
          const IconComponent = iconMap[urgencia.codigo];
          const isSelected = selected === urgencia.id;
          const colorClass = isSelected
            ? selectedColorMap[urgencia.codigo]
            : colorMap[urgencia.codigo];

          return (
            <div
              key={urgencia.id}
              onClick={() => handleSelect(urgencia)}
              className={`
                urgency-card relative
                border-2 rounded-2xl p-5 cursor-pointer
                transition-all duration-300
                ${colorClass}
                ${isSelected ? 'ring-2 ring-offset-2 ring-blue-400 shadow-lg transform scale-105' : 'hover:shadow-md'}
              `}
            >
              {/* Checkmark si está seleccionado */}
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <div className="bg-blue-600 rounded-full w-6 h-6 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-3">
                {/* Icono */}
                <div className="flex-shrink-0">
                  {IconComponent ? (
                    <IconComponent className="w-8 h-8 text-gray-700" />
                  ) : (
                    <span className="text-3xl">{urgencia.icono}</span>
                  )}
                </div>

                {/* Contenido */}
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-gray-800 mb-1">
                    {urgencia.nombre}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed mb-2">
                    {urgencia.descripcion}
                  </p>

                  {/* Tiempo de respuesta */}
                  {urgencia.tiempo_respuesta_horas && (
                    <div className="flex items-center text-xs text-gray-500 mb-1">
                      <Clock className="w-3 h-3 mr-1" />
                      <span>
                        Respuesta en {urgencia.tiempo_respuesta_horas < 24
                          ? `${urgencia.tiempo_respuesta_horas} horas`
                          : `${Math.floor(urgencia.tiempo_respuesta_horas / 24)} días`
                        }
                      </span>
                    </div>
                  )}

                  {/* Multiplicador de precio */}
                  {urgencia.multiplicador_precio > 1 && (
                    <div className="inline-flex items-center mt-2">
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        +{((urgencia.multiplicador_precio - 1) * 100).toFixed(0)}% en el precio
                      </span>
                    </div>
                  )}

                  {urgencia.multiplicador_precio === 1 && (
                    <div className="inline-flex items-center mt-2">
                      <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        Precio normal
                      </span>
                    </div>
                  )}

                  {urgencia.multiplicador_precio === 0 && (
                    <div className="inline-flex items-center mt-2">
                      <span className="bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        Sin costo inicial
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Información adicional */}
      {selected && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Nota:</span> El precio final se ajustará según la urgencia seleccionada.
            Los profesionales recibirán tu solicitud de acuerdo al tiempo de respuesta indicado.
          </p>
        </div>
      )}
    </div>
  );
};

export default UrgencySelector;
