// src/components/SimpleChatbot.jsx - Chatbot sin API (respuestas predefinidas)
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, Minimize2, Maximize2 } from 'lucide-react';

const SimpleChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Respuestas predefinidas
  const responses = {
    servicios: "Ofrecemos los siguientes servicios:\n\n🔌 Electricista\n🚰 Plomero\n🪚 Carpintero\n❄️ Aire Acondicionado\n🔑 Cerrajería\n🎨 Pintura\n🧹 Limpieza\n🌿 Jardinería\n\n¿Te interesa alguno en particular?",

    urgencias: "Tenemos 4 niveles de urgencia:\n\n⏰ Urgente (hoy): +80% precio, 2h respuesta\n🚀 Rápido (2 días): +50% precio, 48h respuesta\n📅 Programado (1 semana): Precio normal\n📋 Solo presupuesto: Sin costo inicial\n\n¿Cuál necesitas?",

    precio: "Los precios varían según:\n- Tipo de servicio\n- Urgencia seleccionada\n- Complejidad del trabajo\n- Materiales necesarios\n\nEn promedio:\n💰 Servicios básicos: $5,000 - $15,000\n💰 Servicios complejos: $15,000+\n\nLos contratistas te enviarán presupuestos personalizados.",

    como: "Es muy sencillo:\n\n1️⃣ Selecciona el tipo de servicio\n2️⃣ Describe tu problema\n3️⃣ Elige la urgencia\n4️⃣ Recibe ofertas de profesionales\n5️⃣ Elige el mejor presupuesto\n6️⃣ Confirma y programa\n7️⃣ ¡Listo! El profesional irá a tu domicilio",

    pagar: "Métodos de pago:\n\n💳 Tarjeta de crédito/débito\n💵 Efectivo al profesional\n🏦 Transferencia bancaria\n\nEl pago se realiza después de confirmar la cita, no por adelantado.",

    evaluar: "¡Sí! Después de cada servicio:\n\n⭐ Puedes calificar al profesional (1-5 estrellas)\n📝 Dejar comentarios públicos\n🎯 Evaluar puntualidad, calidad, limpieza\n\nEl profesional también te calificará a ti. Esto ayuda a mantener la calidad del servicio.",

    cancelar: "Para cancelar:\n\n1. Ve a 'Mis Servicios'\n2. Selecciona la cita\n3. Click en 'Cancelar servicio'\n4. Indica el motivo\n\n⚠️ Cancelaciones frecuentes pueden afectar tu calificación.",

    profesional: "Para ser contratista:\n\n1. Regístrate como 'Contratista'\n2. Completa tu perfil profesional\n3. Agrega certificaciones (si tienes)\n4. Sube fotos de trabajos realizados\n5. Espera verificación (24-48h)\n6. ¡Empieza a recibir solicitudes!\n\nGanaras dinero ofreciendo tus servicios.",

    contacto: "Puedes contactarnos:\n\n📧 Email: soporte@servilinkpro.com\n📱 WhatsApp: +54 11 XXXX-XXXX\n🌐 Web: www.servilinkpro.com\n\n⏰ Horario: Lun-Vie 9:00-18:00\n\nTambién puedes usar el chat durante el servicio para hablar directamente con el profesional."
  };

  useEffect(() => {
    setMessages([{
      role: 'assistant',
      content: '¡Hola! 👋 Soy el asistente virtual de ServiLink Pro.\n\n¿En qué puedo ayudarte hoy?\n\nPuedes preguntarme sobre:\n• Servicios disponibles\n• Cómo funciona la plataforma\n• Precios y urgencias\n• Cómo ser contratista\n• Métodos de pago',
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, {
      role,
      content,
      timestamp: new Date()
    }]);
  };

  const findBestResponse = (userMessage) => {
    const msg = userMessage.toLowerCase().trim();
    const normalizedMsg = msg.replace(/[.,;:?!¿¡]/g, ' ').replace(/\s+/g, ' ');

    // Mensajes muy cortos
    if (normalizedMsg.length < 3) {
      return '¿Podrías ser más específico? 😊\n\nEscribe algo como:\n• "Necesito un electricista"\n• "¿Cómo funciona?"\n• "¿Cuánto cuesta?"';
    }

    // SERVICIOS ESPECÍFICOS (más prioritario)
    const serviciosMatcher = {
      electricista: '🔌 Electricista: Instalaciones, reparaciones, emergencias eléctricas.\n\nPara solicitar ve a "Servicios" → "Electricista"',
      electrica: '🔌 Electricista: Instalaciones, reparaciones, emergencias eléctricas.\n\nPara solicitar ve a "Servicios" → "Electricista"',
      plomero: '🚰 Plomero: Reparación de cañerías, instalación de sanitarios, destapaciones.\n\nPara solicitar ve a "Servicios" → "Plomero"',
      plomeria: '🚰 Plomero: Reparación de cañerías, instalación de sanitarios, destapaciones.\n\nPara solicitar ve a "Servicios" → "Plomero"',
      cañeria: '🚰 Plomero: Reparación de cañerías, instalación de sanitarios, destapaciones.\n\nPara solicitar ve a "Servicios" → "Plomero"',
      carpintero: '🪚 Carpintero: Muebles a medida, reparaciones, instalaciones.\n\nPara solicitar ve a "Servicios" → "Carpintero"',
      carpinteria: '🪚 Carpintero: Muebles a medida, reparaciones, instalaciones.\n\nPara solicitar ve a "Servicios" → "Carpintero"',
      aire: '❄️ Aire Acondicionado: Instalación, mantenimiento, carga de gas, reparación.\n\nPara solicitar ve a "Servicios" → "Aire Acondicionado"',
      acondicionado: '❄️ Aire Acondicionado: Instalación, mantenimiento, carga de gas, reparación.\n\nPara solicitar ve a "Servicios" → "Aire Acondicionado"',
      cerrajero: '🔑 Cerrajería: Apertura de puertas, cambio de cerraduras, duplicados.\n\nPara solicitar ve a "Servicios" → "Cerrajería"',
      cerradura: '🔑 Cerrajería: Apertura de puertas, cambio de cerraduras, duplicados.\n\nPara solicitar ve a "Servicios" → "Cerrajería"',
      pintor: '🎨 Pintura: Pintura de interiores y exteriores, empapelado.\n\nPara solicitar ve a "Servicios" → "Pintura"',
      pintura: '🎨 Pintura: Pintura de interiores y exteriores, empapelado.\n\nPara solicitar ve a "Servicios" → "Pintura"',
      limpieza: '🧹 Limpieza: Limpieza del hogar, limpieza profunda, post-obra.\n\nPara solicitar ve a "Servicios" → "Limpieza"',
      jardinero: '🌿 Jardinería: Mantenimiento de jardines, podas, diseño paisajístico.\n\nPara solicitar ve a "Servicios" → "Jardinería"',
      jardineria: '🌿 Jardinería: Mantenimiento de jardines, podas, diseño paisajístico.\n\nPara solicitar ve a "Servicios" → "Jardinería"',
      jardin: '🌿 Jardinería: Mantenimiento de jardines, podas, diseño paisajístico.\n\nPara solicitar ve a "Servicios" → "Jardinería"'
    };

    for (const [key, value] of Object.entries(serviciosMatcher)) {
      if (normalizedMsg.includes(key)) {
        return value;
      }
    }

    // PREGUNTAS SOBRE "CÓMO SOLICITAR" (muy específico)
    if ((normalizedMsg.includes('como') || normalizedMsg.includes('cómo')) &&
        (normalizedMsg.includes('solicitar') || normalizedMsg.includes('pedir') || normalizedMsg.includes('contratar') || normalizedMsg.includes('usar'))) {
      return responses.como;
    }

    // PREGUNTAS SOBRE SERVICIOS DISPONIBLES
    if ((normalizedMsg.includes('que') || normalizedMsg.includes('qué') || normalizedMsg.includes('cuales') || normalizedMsg.includes('cuáles')) &&
        (normalizedMsg.includes('servicio') || normalizedMsg.includes('ofrec') || normalizedMsg.includes('tienen') || normalizedMsg.includes('hay'))) {
      return responses.servicios;
    }

    // Si solo dice "servicios" o "información"
    if (normalizedMsg === 'servicio' || normalizedMsg === 'servicios' || normalizedMsg === 'informacion' || normalizedMsg === 'información') {
      return responses.servicios;
    }

    // URGENCIAS
    if (normalizedMsg.includes('urgencia') || normalizedMsg.includes('urgente') ||
        normalizedMsg.includes('rapido') || normalizedMsg.includes('rápido') ||
        normalizedMsg.includes('cuando') || normalizedMsg.includes('cuándo') ||
        normalizedMsg.includes('tiempo') || normalizedMsg.includes('plazo')) {
      return responses.urgencias;
    }

    // PRECIOS
    if (normalizedMsg.includes('precio') || normalizedMsg.includes('costo') ||
        normalizedMsg.includes('cuanto') || normalizedMsg.includes('cuánto') ||
        normalizedMsg.includes('vale') || normalizedMsg.includes('cobr') ||
        normalizedMsg.includes('tarifа') || normalizedMsg.includes('presupuesto')) {
      return responses.precio;
    }

    // PAGOS
    if ((normalizedMsg.includes('como') || normalizedMsg.includes('cómo')) &&
        (normalizedMsg.includes('pag') || normalizedMsg.includes('cobr'))) {
      return responses.pagar;
    }

    if (normalizedMsg.includes('tarjeta') || normalizedMsg.includes('efectivo') ||
        normalizedMsg.includes('transferencia') || normalizedMsg.includes('metodo de pago')) {
      return responses.pagar;
    }

    // EVALUACIONES
    if (normalizedMsg.includes('evalua') || normalizedMsg.includes('califica') ||
        normalizedMsg.includes('rating') || normalizedMsg.includes('reseña') ||
        normalizedMsg.includes('estrella') || normalizedMsg.includes('opinion') ||
        normalizedMsg.includes('comentario')) {
      return responses.evaluar;
    }

    // CANCELACIONES
    if (normalizedMsg.includes('cancelar') || normalizedMsg.includes('anular') ||
        normalizedMsg.includes('reprogramar') || normalizedMsg.includes('cambiar fecha') ||
        normalizedMsg.includes('suspender')) {
      return responses.cancelar;
    }

    // SER PROFESIONAL/CONTRATISTA
    if ((normalizedMsg.includes('ser') || normalizedMsg.includes('quiero') || normalizedMsg.includes('puedo')) &&
        (normalizedMsg.includes('profesional') || normalizedMsg.includes('contratista') ||
         normalizedMsg.includes('trabajar') || normalizedMsg.includes('ofrecer'))) {
      return responses.profesional;
    }

    if (normalizedMsg.includes('ganar dinero') || normalizedMsg.includes('registrar') ||
        normalizedMsg.includes('inscribir')) {
      return responses.profesional;
    }

    // CONTACTO
    if (normalizedMsg.includes('contacto') || normalizedMsg.includes('soporte') ||
        normalizedMsg.includes('telefono') || normalizedMsg.includes('teléfono') ||
        normalizedMsg.includes('email') || normalizedMsg.includes('correo') ||
        normalizedMsg.includes('hablar') || normalizedMsg.includes('comunicar') ||
        normalizedMsg.includes('whatsapp')) {
      return responses.contacto;
    }

    // SALUDOS
    if (normalizedMsg.includes('hola') || normalizedMsg.includes('bueno') ||
        normalizedMsg.includes('buena') || normalizedMsg.includes('saludos') ||
        normalizedMsg.includes('hey') || normalizedMsg.includes('ey') ||
        normalizedMsg === 'hi' || normalizedMsg === 'hello') {
      return '¡Hola! 😊 Bienvenido a ServiLink Pro.\n\n¿En qué puedo ayudarte?\n\nEscribe por ejemplo:\n• "¿Qué servicios tienen?"\n• "Necesito un plomero"\n• "¿Cómo funciona?"\n• "Precios"';
    }

    // AGRADECIMIENTOS
    if (normalizedMsg.includes('gracias') || normalizedMsg.includes('perfecto') ||
        normalizedMsg.includes('excelente') || normalizedMsg.includes('genial') ||
        normalizedMsg.includes('bien') || normalizedMsg.includes('ok')) {
      return '¡De nada! 😊\n\n¿Necesitas algo más?\n\nPuedo ayudarte con:\n• Servicios disponibles\n• Precios\n• Urgencias\n• Cómo solicitar';
    }

    // DESPEDIDAS
    if (normalizedMsg.includes('adios') || normalizedMsg.includes('adiós') ||
        normalizedMsg.includes('chao') || normalizedMsg.includes('hasta') ||
        normalizedMsg.includes('bye')) {
      return '¡Hasta luego! 👋\n\nVuelve cuando necesites ayuda.\n\n¡Que tengas un excelente día!';
    }

    // RESPUESTA POR DEFECTO (más útil)
    return 'No estoy seguro de entender tu pregunta. 🤔\n\n¿Te refieres a...?\n\n1️⃣ Servicios disponibles\n2️⃣ Cómo solicitar\n3️⃣ Precios\n4️⃣ Urgencias\n5️⃣ Pagos\n6️⃣ Ser contratista\n\nEscribe el número o el tema que te interesa.';
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    addMessage('user', userMessage);
    setIsTyping(true);

    // Simular delay de escritura
    setTimeout(() => {
      const response = findBestResponse(userMessage);
      addMessage('assistant', response);
      setIsTyping(false);
    }, 800);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full p-4 shadow-2xl hover:bg-blue-700 transition-all duration-300 hover:scale-110 z-50 group"
        aria-label="Abrir chat"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute top-0 right-0 h-3 w-3 bg-green-500 rounded-full animate-pulse"></span>

        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block">
          <div className="bg-gray-900 text-white text-sm rounded-lg py-2 px-3 whitespace-nowrap">
            ¿Necesitas ayuda? 💬
            <div className="absolute bottom-0 right-4 transform translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900"></div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-6 right-6 bg-white rounded-2xl shadow-2xl z-50 flex flex-col transition-all duration-300 ${
        isMinimized ? 'h-16 w-80' : 'h-[600px] w-96'
      }`}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="bg-white rounded-full p-2">
              <MessageCircle className="w-5 h-5 text-blue-600" />
            </div>
            <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-white"></span>
          </div>
          <div>
            <h3 className="font-semibold text-sm">Asistente ServiLink</h3>
            <p className="text-xs text-blue-100">En línea • Respuestas rápidas</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="hover:bg-blue-500 p-1.5 rounded-lg transition-colors"
            aria-label={isMinimized ? 'Maximizar' : 'Minimizar'}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="hover:bg-blue-500 p-1.5 rounded-lg transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {message.content}
                  </p>
                  <span
                    className={`text-xs mt-1 block ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white rounded-b-2xl">
            <div className="flex items-end space-x-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu pregunta..."
                rows={1}
                className="flex-1 resize-none border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                aria-label="Enviar"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Presiona Enter para enviar
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default SimpleChatbot;
