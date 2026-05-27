import React, { useState, useEffect, useRef } from 'react';
import { FiSend, FiMinus, FiX, FiLoader } from 'react-icons/fi';
import { CSSTransition } from 'react-transition-group';
import axios from 'axios';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userMessage, setUserMessage] = useState('');
  const [messages, setMessages] = useState([
    { text: 'Hello! I am MediBot. How can I assist you today?', isBot: true }
  ]);
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // nodeRef fixes the findDOMNode deprecation warning
  const buttonRef = useRef(null);
  const chatWindowRef = useRef(null);

  const toggleChat = () => {
    if (isOpen) {
      setTimeout(() => setIsButtonVisible(true), 400);
    } else {
      setIsButtonVisible(false);
    }
    setIsOpen(!isOpen);
  };

  const handleInputChange = (e) => setUserMessage(e.target.value);

  const fetchBotResponse = async (messages) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ messages }),
      });
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      const data = await response.json();
      return data.reply || 'I could not get a response. Please try again.';
    } catch (error) {
      console.error('Error fetching bot response:', error);
      return 'Sorry, I am having trouble connecting right now. Please try again in a moment.';
    }
  };

  const handleSendMessage = async () => {
    if (userMessage.trim() === '') return;
    const newMessages = [...messages, { text: userMessage, isBot: false }];
    setMessages(newMessages);
    setUserMessage('');
    setIsLoading(true);
    const botResponse = await fetchBotResponse(newMessages);
    setIsLoading(false);
    setMessages([...newMessages, { text: botResponse.replace(/->/g, '•'), isBot: true }]);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  useEffect(() => {
    const chatContainer = document.querySelector('.message-container');
    if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { setLoading(false); return; }
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, {
          headers: { 'x-auth-token': token },
        });
        setUserData(res.data);
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    setIsButtonVisible(userData?.role === 'Patient');
  }, [userData]);

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50">
      <CSSTransition nodeRef={buttonRef} in={isButtonVisible} timeout={400} classNames="fade" unmountOnExit>
        <div
          ref={buttonRef}
          className="w-16 h-16 bg-teal-500 hover:bg-teal-600 transition duration-500 ease-in-out rounded-full flex items-center justify-center cursor-pointer shadow-lg transform hover:scale-105"
          onClick={toggleChat}
        >
          <span className="text-white font-bold text-2xl">+</span>
        </div>
      </CSSTransition>

      <CSSTransition
        nodeRef={chatWindowRef}
        in={isOpen}
        timeout={300}
        classNames="slide"
        unmountOnExit
        onExited={() => setIsButtonVisible(true)}
      >
        <div
          ref={chatWindowRef}
          className="w-[calc(100vw-1.5rem)] sm:w-96 h-[min(30rem,calc(100vh-2rem))] bg-white rounded-lg shadow-xl flex flex-col transition-all duration-500 ease-in-out transform origin-bottom"
        >
          <div className="bg-teal-700 p-4 flex justify-between items-center text-white rounded-t-lg">
            <span className="font-semibold text-lg">MediBot</span>
            <div className="flex space-x-2">
              <button onClick={toggleChat} className="hover:text-teal-300 transition-all"><FiMinus size={18} /></button>
              <button onClick={toggleChat} className="hover:text-teal-300 transition-all"><FiX size={18} /></button>
            </div>
          </div>

          <div className="flex-grow p-4 overflow-y-auto bg-gray-50 message-container">
            <div className="flex flex-col space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.isBot ? 'self-start' : 'self-end'}`}>
                  <div
                    className={`p-3 rounded-lg shadow-md break-words max-w-xs ${msg.isBot ? 'bg-gray-200 text-gray-800' : 'bg-teal-500 text-white'}`}
                    style={{ wordBreak: 'break-word' }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="self-start flex items-center space-x-2 text-gray-500">
                  <FiLoader className="animate-spin" size={20} />
                  <span>MediBot is typing...</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center p-4 bg-gray-100 rounded-b-lg border-t border-gray-300">
            <input
              type="text"
              value={userMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-grow p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            />
            <button
              onClick={handleSendMessage}
              className="ml-2 bg-teal-500 text-white font-bold py-3 px-5 rounded-lg shadow-lg hover:bg-teal-600 transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              <FiSend size={20} />
            </button>
          </div>
        </div>
      </CSSTransition>

      <style>{`
        .fade-enter { opacity: 0; transform: scale(0.8); }
        .fade-enter-active { opacity: 1; transform: scale(1); transition: opacity 400ms, transform 400ms; }
        .fade-exit { opacity: 1; transform: scale(1); }
        .fade-exit-active { opacity: 0; transform: scale(0.8); transition: opacity 400ms, transform 400ms; }
        .slide-enter { opacity: 0; transform: translateY(20px) scale(0.95); }
        .slide-enter-active { opacity: 1; transform: translateY(0) scale(1); transition: all 300ms ease; }
        .slide-exit { opacity: 1; transform: translateY(0) scale(1); }
        .slide-exit-active { opacity: 0; transform: translateY(20px) scale(0.95); transition: all 300ms ease; }
      `}</style>
    </div>
  );
};

export default Chatbot;
