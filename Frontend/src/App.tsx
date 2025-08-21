import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  RefreshCw,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  UserX,
} from "lucide-react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import CurrentToken from "./components/CurrentToken";
import PatientCard from "./components/PatientCard";
import Toast from "./components/Toast";
import HelpButton from "./components/HelpButton";
import AddPatientModal from "./components/AddPatientModal";
import NotificationPanel from "./components/NotificationPanel";
import PatientDetailsModal from "./components/PatientDetailsModal";
import { Patient, QueueStats, Notification } from "./types";
import { updateWaitTimes, calculateQueueStats } from "./utils/queueLogic";

const BACKEND_URL = "http://localhost:5000"; // Your ngrok or production URL (trimmed)
const clinicId = "clinic123";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentToken, setCurrentToken] = useState(101);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState({
    message: "",
    isVisible: false,
    type: "success" as "success" | "error" | "info",
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [queueStats, setQueueStats] = useState<QueueStats>({
    totalWaiting: 0,
    averageWaitTime: 0,
    urgentCases: 0,
    completedToday: 0,
    noShows: 0,
  });

  // Fetch queue data on mount
  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
  try {
    console.log("Fetching queue...");
    const res = await fetch(`${BACKEND_URL}/clinic/${clinicId}/queue`);
    const data: Patient[] = await res.json();
    console.log("Queue data received:", data);
    setPatients(data);
    setQueueStats(calculateQueueStats(data));
    setIsLoaded(true);
  } catch (error) {
    console.error("Fetch queue error:", error);
    showToast("Failed to fetch queue", "error");
    setIsLoaded(true);
  }
};


  // Call next patient API and refresh queue
  const callNextPatient = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/clinic/${clinicId}/next`, {
        method: "POST",
      });
      const result = await res.json();
      showToast(result.message, "success");
      if (result.token) setCurrentToken(result.token.tokenNumber);
      await fetchQueue();
      addNotification({
        type: "system",
        message: result.message,
        timestamp: new Date(),
      });
    } catch (error) {
      showToast("Error calling next patient", "error");
    }
  };

  const showToast = (message: string, type: "success" | "error" | "info") => {
    setToast({ message, isVisible: true, type });
  };

  // Filter patients based on search input
  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.tokenNumber.toString().includes(searchQuery) ||
      patient.phone.includes(searchQuery) ||
      patient.appointmentType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const waitingPatients = filteredPatients.filter((p) => p.status === "waiting");

  // Add notification to the notifications state
  const addNotification = (notification: Omit<Notification, "id" | "read">) => {
    setNotifications((prev) => [
      ...prev,
      {
        ...notification,
        id: Math.random().toString(36).substr(2, 9),
        read: false,
        timestamp: new Date(),
      },
    ]);
  };

  const addPatient = async (
    patientData: Omit<
      Patient,
      "id" | "tokenNumber" | "timeWaiting" | "actualWaitTime" | "arrivalTime"
    >
  ) => {
    try {
      // Send to backend API to add patient/token
      const response = await fetch(`${BACKEND_URL}/webhook/whatsapp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinicId,
          name: patientData.name,
          phone: patientData.phone,
          // Add more fields here if your backend requires them
        }),
      });

      if (!response.ok) throw new Error("Failed to add patient");

      // After adding, reload queue
      await fetchQueue();
      setShowAddPatientModal(false);
      showToast(`Patient ${patientData.name} added successfully`, "success");
    } catch (error) {
      showToast("Error adding patient", "error");
    }
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updatePatient = (patientId: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, ...updates } : p))
    );
    showToast("Patient information updated", "success");
  };

  const callPatient = (id: string | number) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "called", calledTime: new Date() } : p
      )
    );
    showToast(`Patient called!`, "success");
  };

  const completePatient = (patientId: string | number) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, status: "completed", completedTime: new Date() }
          : p
      )
    );
    showToast("Patient marked as completed", "success");
  };

  const skipPatient = (patientId: string | number) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, status: "waiting", calledTime: undefined }
          : p
      )
    );
    showToast("Patient skipped", "info");
  };

  const cancelPatient = (patientId: string | number) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, status: "cancelled" } : p))
    );
    showToast("Patient cancelled", "error");
  };

  const noShowPatient = (patientId: string | number) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, status: "no-show" } : p))
    );
    showToast("Patient marked as no-show", "error");
  };

  console.log("Patients:", patients);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDarkMode ? "bg-gray-900" : "bg-gray-50"
      }`}
    >
      <Sidebar
        isDarkMode={isDarkMode}
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div
        className={`lg:ml-64 transition-all duration-300 ${
          isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <Header
          isDarkMode={isDarkMode}
          toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          notificationCount={notifications.filter((n) => !n.read).length}
          onAddPatient={() => setShowAddPatientModal(true)}
          onShowNotifications={() => setShowNotificationPanel(true)}
        />

        <main className="p-6">
          <div className="mb-8">
            <h1
              className={`text-3xl font-bold ${
                isDarkMode ? "text-white" : "text-gray-800"
              }`}
            >
              Dashboard
            </h1>
            <p
              className={`mt-2 ${
                isDarkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Manage your queue efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-1">
              <CurrentToken
                currentToken={currentToken}
                isDarkMode={isDarkMode}
              />
              <div className="mt-6">
                <button
                  onClick={callNextPatient}
                  disabled={waitingPatients.length === 0}
                  className="w-full bg-gradient-to-r from-teal-500 to-green-500 text-white px-6 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <span>Call Next</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              <div
                className={`mt-6 ${
                  isDarkMode ? "bg-gray-800" : "bg-white"
                } rounded-xl shadow-lg p-6 space-y-4`}
              >
                <h3
                  className={`text-lg font-semibold mb-4 ${
                    isDarkMode ? "text-white" : "text-gray-800"
                  }`}
                >
                  Queue Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">{/* stats UI */}</div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-2xl font-bold ${
                    isDarkMode ? "text-white" : "text-gray-800"
                  }`}
                >
                  Queue
                </h2>
                <button
                  onClick={fetchQueue}
                  className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
                    isDarkMode
                      ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                      : "bg-white text-gray-600 hover:bg-gray-100"
                  } shadow-md`}
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPatients.length > 0 ? (
                  filteredPatients.map((patient) => (
                    <PatientCard
                      key={patient.id || patient._id}
                      patient={patient}
                      isDarkMode={isDarkMode}
                      onViewDetails={() => setSelectedPatient(patient)}
                      onCallPatient={callPatient}
                      onCompletePatient={completePatient}
                      onSkip={skipPatient}
                      onCancel={cancelPatient}
                      onNoShow={noShowPatient}
                    />
                  ))
                ) : (
                  <div
                    className={`col-span-full text-center py-12 ${
                      isDarkMode ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    <p>No patients found matching your search.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      <Toast
        message={toast.message}
        isVisible={toast.isVisible}
        onClose={() => setToast((prev) => ({ ...prev, isVisible: false }))}
        type={toast.type}
      />
      <HelpButton isDarkMode={isDarkMode} />
      <AddPatientModal
        isOpen={showAddPatientModal}
        onClose={() => setShowAddPatientModal(false)}
        onAddPatient={addPatient}
        existingPatients={patients}
        isDarkMode={isDarkMode}
      />
      <NotificationPanel
        notifications={notifications}
        isOpen={showNotificationPanel}
        onClose={() => setShowNotificationPanel(false)}
        onMarkAsRead={markNotificationAsRead}
        onMarkAllAsRead={markAllNotificationsAsRead}
        isDarkMode={isDarkMode}
      />
      <PatientDetailsModal
        patient={selectedPatient}
        isOpen={showPatientDetails}
        onClose={() => {
          setShowPatientDetails(false);
          setSelectedPatient(null);
        }}
        onUpdatePatient={updatePatient}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

export default App;
