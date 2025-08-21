import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

interface HelpButtonProps {
  isDarkMode: boolean;
}

const HelpButton: React.FC<HelpButtonProps> = ({ isDarkMode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className={`mb-4 w-80 h-96 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-2xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} transform transition-all duration-300 scale-100 opacity-100`}>
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Help & Support
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className={`p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 h-80 overflow-y-auto">
            <div className="space-y-4">
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  👋 Hello! How can I help you today?
                </p>
              </div>
              <div className="space-y-2">
                <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  Quick Help Topics:
                </h4>
                <ul className={`space-y-1 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <li>• How to call next patient</li>
                  <li>• Managing patient queue</li>
                  <li>• Using search function</li>
                  <li>• Cancelling appointments</li>
                  <li>• System settings</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-teal-500 to-green-500 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
};

export default HelpButton;