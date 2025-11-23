// src/components/GeminiChatbot.jsx
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, Minimize2, Maximize2, Loader } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GeminiChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [genAI, setGenAI] = useState(null);
  const [chat, setChat] = useState(null);
  const messagesEndRef = useRef(null);

  // Inicializar Gemini AI
  useEffect(() => {
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyDdq4kZYxuRoeSdGYBkq6aoP2QMy62RGvs';
      const ai = new GoogleGenerativeAI(apiKey);
      setGenAI(ai);

      // Mensaje de bienvenida
      setMessages([{
        role: 'assistant',
        content: '¡Hola! 👋 Soy el asistente virtual de ServiLink Pro. ¿En qué puedo ayudarte hoy?',
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Error initializing Gemini:', error);
    }
  }, []);

  // Inicializar chat cuando se abre
  useEffect(() => {
    if (isOpen && genAI && !chat) {
      initializeChat();
    }
  }, [isOpen, genAI]);

  // Auto-scroll cuando hay nuevos mensajes
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeChat = async () => {
    try {
      // Probar con diferentes modelos disponibles
      // Primero intentar con gemini-pro (modelo estable)
      let model;
      try {
        model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      } catch (err) {
        console.log('gemini-pro no disponible, intentando gemini-1.5-flash');
        model = genAI.getGenerativeModel({ model: 'models/gemini-1.5-flash-latest' });
      }

      // Contexto del sistema para que sepa sobre ServiLink Pro
      const context = `Eres un asistente virtual amigable y profesional de ServiLink Pro, una plataforma que conecta clientes con profesionales de servicios del hogar (electricistas, plomeros, carpinteros, etc.).

Tu rol es:
1. Ayudar a los usuarios a entender cómo funciona la plataforma
2. Responder preguntas sobre servicios disponibles
3. Guiar en el proceso de solicitud de servicios
4. Explicar el sistema de urgencias (Urgente, Lo antes posible, Programado, Solo presupuesto)
5. Informar sobre evaluaciones y calificaciones
6. Ayudar con dudas sobre pagos y presupuestos

Servicios disponibles en la plataforma:
- Electricista (instalaciones, reparaciones, emergencias eléctricas)
- Plomero (reparación de cañerías, instalación de sanitarios, destapaciones)
- Carpintero (muebles, reparaciones, instalaciones)
- Aire Acondicionado (instalación, mantenimiento, reparación)
- Cerrajería (apertura de puertas, cambio de cerraduras)
- Pintura (pintura de interiores y exteriores)
- Limpieza (limpieza del hogar, limpieza profunda)
- Jardinería (mantenimiento de jardines, podas)

Niveles de urgencia:
1. Urgente (hoy mismo): +80% en el precio, respuesta en 2 horas
2. Lo antes posible (2 días): +50% en el precio, respuesta en 48 horas
3. Puedo programar (1 semana): Precio normal, respuesta en 1 semana
4. Solo presupuesto: Sin costo inicial

Siempre sé cortés, conciso y útil. Si no sabes algo específico, recomienda contactar al soporte.`;

      const chatInstance = model.startChat({
        generationConfig: {
          maxOutputTokens: 1000,
          temperature: 0.7,
          topP: 0.8,
          topK: 40,
        },
        history: [
          {
            role: 'user',
            parts: [{ text: context }],
          },
          {
            role: 'model',
            parts: [{ text: '¡Entendido! Estoy listo para ayudar a los usuarios de ServiLink Pro con cualquier duda o consulta sobre la plataforma.' }],
          },
        ],
      });

      setChat(chatInstance);
    } catch (error) {
      console.error('Error initializing chat:', error);
      addMessage('assistant', 'Lo siento, hubo un error al inicializar el chat. Por favor, intenta más tarde.');
    }
  };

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

  const handleSend = async () => {
    if (!input.trim() || isLoading || !chat) return;

    const userMessage = input.trim();
    setInput('');
    addMessage('user', userMessage);
    setIsLoading(true);

    try {
      const result = await chat.sendMessage(userMessage);
      const response = await result.response;
      const text = response.text();

      addMessage('assistant', text);
    } catch (error) {
      console.error('Error sending message:', error);
      addMessage('assistant', 'Lo siento, hubo un error al procesar tu mensaje. ¿Podrías intentar de nuevo?');
    } finally {
      setIsLoading(false);
    }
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
            <p className="text-xs text-blue-100">En línea • Powered by Gemini AI</p>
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

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Loader className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-sm text-gray-600">Escribiendo...</span>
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
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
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

export default GeminiChatbot;
