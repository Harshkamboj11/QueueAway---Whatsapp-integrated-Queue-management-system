import { Patient, QueueStats } from '../types';

export const generateTokenNumber = (existingPatients: Patient[]): number => {
  const today = new Date();
  const datePrefix = today.getDate().toString().padStart(2, '0');
  const existingTokens = existingPatients
    .map(p => p.tokenNumber)
    .filter(token => token.toString().startsWith(datePrefix));
  
  if (existingTokens.length === 0) {
    return parseInt(`${datePrefix}01`);
  }
  
  const maxToken = Math.max(...existingTokens);
  return maxToken + 1;
};

export const calculateWaitTime = (arrivalTime: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - arrivalTime.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 60) {
    return `${diffMins} min`;
  } else {
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}m`;
  }
};

export const updateWaitTimes = (patients: Patient[]): Patient[] => {
  return patients.map(patient => ({
    ...patient,
    timeWaiting: calculateWaitTime(patient.arrivalTime),
    actualWaitTime: Math.floor((new Date().getTime() - patient.arrivalTime.getTime()) / (1000 * 60))
  }));
};

export const getNextPatient = (patients: Patient[]): Patient | null => {
  const waitingPatients = patients
    .filter(p => p.status === 'waiting')
    .sort((a, b) => {
      // Priority order: emergency > urgent > normal
      const priorityOrder = { emergency: 3, urgent: 2, normal: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      // If same priority, sort by arrival time (FIFO)
      return a.arrivalTime.getTime() - b.arrivalTime.getTime();
    });
  
  return waitingPatients.length > 0 ? waitingPatients[0] : null;
};

export const calculateQueueStats = (patients: Patient[]): QueueStats => {
  const waiting = patients.filter(p => p.status === 'waiting');
  const completed = patients.filter(p => p.status === 'completed');
  const noShows = patients.filter(p => p.status === 'no-show');
  const urgent = waiting.filter(p => p.priority === 'urgent' || p.priority === 'emergency');
  
  const totalWaitTime = waiting.reduce((sum, p) => sum + p.actualWaitTime, 0);
  const averageWaitTime = waiting.length > 0 ? Math.round(totalWaitTime / waiting.length) : 0;
  
  return {
    totalWaiting: waiting.length,
    averageWaitTime,
    urgentCases: urgent.length,
    completedToday: completed.length,
    noShows: noShows.length
  };
};

export const shouldShowLongWaitNotification = (patient: Patient): boolean => {
  return patient.actualWaitTime > 30 && patient.status === 'waiting';
};