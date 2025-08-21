export interface Patient {
  _id: string;
  id: string;
  tokenNumber: number;
  name: string;
  phone: string;
  appointmentType: string;
  status: 'waiting' | 'called' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  timeWaiting: string;
  actualWaitTime: number; // in minutes
  priority: 'normal' | 'urgent' | 'emergency';
  arrivalTime: Date;
  calledTime?: Date;
  completedTime?: Date;
  notes?: string;
}

export interface QueueStats {
  totalWaiting: number;
  averageWaitTime: number;
  urgentCases: number;
  completedToday: number;
  noShows: number;
}

export interface Notification {
  id: string;
  type: 'patient-arrived' | 'urgent-case' | 'long-wait' | 'system';
  message: string;
  timestamp: Date;
  read: boolean;
  patientId?: string;
}

export interface Patient {
  id: string;
  tokenNumber: number;
  name: string;
  phone: string;
  appointmentType: string;
  status: 'waiting' | 'called' | 'completed' | 'cancelled' | 'no-show' | 'in-progress'; // <-- add in-progress here!
  timeWaiting: string;
  priority: 'normal' | 'urgent' | 'emergency';
  arrivalTime: Date;
  calledTime?: Date;
  completedTime?: Date;
  notes?: string;
}
