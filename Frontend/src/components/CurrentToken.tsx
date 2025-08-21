import React, { useEffect, useState } from 'react';

interface CurrentTokenProps {
  currentToken: number;
  isDarkMode: boolean;
}

const CurrentToken: React.FC<CurrentTokenProps> = ({ currentToken, isDarkMode }) => {
  const [displayToken, setDisplayToken] = useState(currentToken);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (currentToken !== displayToken) {
      setIsAnimating(true);
      setTimeout(() => {
        setDisplayToken(currentToken);
        setTimeout(() => setIsAnimating(false), 300);
      }, 300);
    }
  }, [currentToken, displayToken]);

  return (
    <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8 text-center transition-all duration-300`}>
      <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
        Current Token
      </h2>
      <div className="relative">
        {/* Glow Effect */}
        <div className={`absolute inset-0 rounded-full opacity-20 animate-pulse ${
          isDarkMode ? 'bg-teal-400' : 'bg-teal-500'
        }`} />
        
        {/* Token Number */}
        <div className={`relative w-32 h-32 mx-auto rounded-full flex items-center justify-center bg-gradient-to-r from-teal-500 to-green-500 shadow-2xl transition-transform duration-300 ${
          isAnimating ? 'scale-110' : 'scale-100'
        }`}>
          <span className={`text-5xl font-bold text-white transition-all duration-300 ${
            isAnimating ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
          }`}>
            {displayToken-100}
          </span>
        </div>
      </div>
      
      <div className="mt-6 space-y-2">
        <p className={`text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Now Serving
        </p>
        <div className="flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
          <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Customer is being called
          </span>
        </div>
      </div>
    </div>
  );
};

export default CurrentToken;