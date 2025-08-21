import React from 'react';
import { Clock, User, MoreVertical, Phone, Calendar, Eye, Play, CheckCircle, XCircle, UserX } from 'lucide-react';

// Defensive fallback for empty/missing fields
const safeStr = (val: any, def: string = "Unknown") => typeof val === "string" ? val : def;

type Patient = {
  id: string | number;
  name?: string;
  appointmentType?: string;
  phone?: string;
  status?: string;
  priority?: string;
  tokenNumber?: string | number;
  timeWaiting?: string | number;
  calledTime?: string | number | Date;
  // Add other fields as needed
};

type PatientCardProps = {
  patient: Patient;
  isDarkMode: boolean;
  onViewDetails: (patient: Patient) => void;
  onCallPatient: (id: string | number) => void;
  onCompletePatient: (id: string | number) => void;
  onSkip: (id: string | number) => void;
  onCancel: (id: string | number) => void;
  onNoShow: (id: string | number) => void;
};

const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  isDarkMode,
  onViewDetails,
  onCallPatient,
  onCompletePatient,
  onSkip,
  onCancel,
  onNoShow
}) => {
  // Safeguard all string fields
  const name = safeStr(patient?.name);
  const appointmentType = safeStr(patient?.appointmentType);
  const phone = safeStr(patient?.phone);
  const status = safeStr(patient?.status);
  const priority = safeStr(patient?.priority);

  // Choose a human label for appointmentType
  const appointmentLabel = appointmentType
    ? appointmentType.charAt(0).toUpperCase() + appointmentType.slice(1).replace('-', ' ')
    : "Not Set";

  // Status label
  const statusLabel = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";

  // Get token number (fallback to "?" if missing)
  const tokenNumber = patient?.tokenNumber ? patient.tokenNumber : "?";

  const getStatusColor = (statusStr: string) => {
    switch (statusStr) {
      case 'waiting': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'called': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'in-progress': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'no-show': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getPriorityIndicator = (priorityStr: string) => {
    switch (priorityStr) {
      case 'emergency': return <div className="absolute top-2 right-2 w-3 h-3 bg-red-600 rounded-full animate-ping" />;
      case 'urgent': return <div className="absolute top-2 right-2 w-3 h-3 bg-orange-500 rounded-full animate-pulse" />;
      default: return null;
    }
  };

  return (
    <div className={`relative ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 p-6 border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
      {getPriorityIndicator(priority)}

      {/* Token Number Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="bg-gradient-to-r from-teal-500 to-green-500 text-white px-4 py-2 rounded-full text-lg font-bold">
          #{tokenNumber}
        </div>
        <div className="relative group">
          <button className={`p-2 rounded-full transition-colors duration-200 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
            <MoreVertical className="w-4 h-4" />
          </button>
          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 border border-gray-200 dark:border-gray-700">
            <button onClick={() => onViewDetails(patient)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg">
              <Eye className="w-4 h-4" /><span>View Details</span>
            </button>
            {status === 'waiting' && (
              <button onClick={() => onCallPatient(patient.id)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900">
                <Play className="w-4 h-4" /><span>Call Patient</span>
              </button>
            )}
            {(status === 'called' || status === 'in-progress') && (
              <button onClick={() => onCompletePatient(patient.id)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900">
                <CheckCircle className="w-4 h-4" /><span>Mark Complete</span>
              </button>
            )}
            <button onClick={() => onSkip(patient.id)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900">
              <Clock className="w-4 h-4" /><span>Skip</span>
            </button>
            <button onClick={() => onNoShow(patient.id)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
              <UserX className="w-4 h-4" /><span>Mark No-Show</span>
            </button>
            <button onClick={() => onCancel(patient.id)} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded-b-lg">
              <XCircle className="w-4 h-4" /><span>Cancel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patient Info */}
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 rounded-full bg-gradient-to-r from-teal-400 to-green-400 flex items-center justify-center`}>
            <User className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{name}</h3>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{appointmentLabel}</p>
          </div>
        </div>
        {/* Contact Info */}
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
          <Phone className="w-3 h-3" /><span>{phone}</span>
        </div>
        {/* Status and Time */}
        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>{statusLabel}</span>
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Clock className="w-4 h-4" /><span>Waiting: {patient.timeWaiting || "?"}</span>
          </div>
        </div>
        {/* Additional Info for Called/In-Progress patients */}
        {patient?.calledTime && (
          <div className="mt-2 text-xs text-gray-500 flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>Called at: {new Date(patient.calledTime).toLocaleTimeString()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientCard;
