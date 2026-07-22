/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSpreadsheet, Plus, Settings, HelpCircle, Save, RotateCcw, 
  CheckCircle, Download, Upload, AlertCircle, ChevronLeft, ChevronRight, BarChart3, Users, Info,
  Search, X, Menu, Briefcase, MapPin, Building, Trash2, Cloud, CloudOff, RefreshCw, Calendar, Sliders
} from 'lucide-react';
import {
  isFirebaseConfigured,
  isOfflineError,
  dbFetchEmployees,
  dbSaveEmployee,
  dbDeleteEmployee,
  dbFetchAttendance,
  dbSaveAttendance,
  dbBulkSync
} from './utils/firebase';
import ExcelHeader from './components/ExcelHeader';
import DashboardView from './components/DashboardView';
import MonthSheetView from './components/MonthSheetView';
import PeopleStrongDashboard from './components/PeopleStrongDashboard';
import SalaryCompensationPortal from './components/SalaryCompensationPortal';
import SecurityAccessGateway from './components/SecurityAccessGateway';
import AdminEditPortal from './components/AdminEditPortal';
import GitHubSyncModal from './components/GitHubSyncModal';
import { EmployeeInfo, DayRecord } from './types';
import { 
  generateRealisticAttendanceData, 
  generateMonthRecords, 
  MONTH_NAMES, 
  recalculateDayStats,
  getHolidaysForYear
} from './utils/calendar';

// Default list of 40 corporate employees conforming to the user request "there are 40 employee"
const DEFAULT_EMPLOYEES: EmployeeInfo[] = [
  {
    id: "EMP-2026-904",
    name: "Abhisek Banerjee",
    role: "Principal Software Engineer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-001",
    name: "Ananya Sengupta",
    role: "Senior HR Manager",
    department: "Human Resources",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-002",
    name: "Arjun Sharma",
    role: "Senior Operations Lead",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-003",
    name: "Priyanjali Dey",
    role: "Product Manager",
    department: "Product Management",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-004",
    name: "Rajesh Mukhopadhyay",
    role: "Lead QA Engineer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-005",
    name: "Souvik Das",
    role: "DevOps Engineer",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-006",
    name: "Debosmita Roy",
    role: "UI/UX Designer",
    department: "Design Studio",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-007",
    name: "Subhadip Ghosal",
    role: "Senior Analyst",
    department: "Finance",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-008",
    name: "Paramita Chakrabarti",
    role: "Content Strategist",
    department: "Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-009",
    name: "Vikramaditya Sen",
    role: "Legal Counsel",
    department: "Legal",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-010",
    name: "Riya Bose",
    role: "Customer Success Specialist",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-011",
    name: "Amitava Guha",
    role: "Security Analyst",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-012",
    name: "Sreyashi Dutta",
    role: "Talent Acquisition Specialist",
    department: "Human Resources",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-013",
    name: "Prasenjit Halder",
    role: "Database Administrator",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-014",
    name: "Tanmay Bhattacharya",
    role: "Backend Developer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-015",
    name: "Nilanjana Sarkar",
    role: "Frontend Developer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-016",
    name: "Arpan Mitra",
    role: "Cloud Architect",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-017",
    name: "Sohini Mukherjee",
    role: "Business Analyst",
    department: "Product Management",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-018",
    name: "Indranil Chowdhury",
    role: "Sales Director",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-019",
    name: "Poulomi Banik",
    role: "Marketing Executive",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-020",
    name: "Sayak Paul",
    role: "Mobile Developer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-021",
    name: "Moumita Majumder",
    role: "Executive Assistant",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-022",
    name: "Kaushik Ganguly",
    role: "Support Engineer",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-023",
    name: "Rituparna Sen",
    role: "Corporate Trainer",
    department: "Human Resources",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-024",
    name: "Abhishek Chatterjee",
    role: "Financial Controller",
    department: "Finance",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-025",
    name: "Piyali Ghosh",
    role: "Social Media Manager",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-026",
    name: "Sudipto Nandi",
    role: "Network Engineer",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-027",
    name: "Aditi Pal",
    role: "SEO Specialist",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-028",
    name: "Shibaji Hazra",
    role: "Facilities Manager",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-029",
    name: "Jayati Samanta",
    role: "Payroll Analyst",
    department: "Finance",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-030",
    name: "Sayan Acharya",
    role: "Systems Administrator",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-031",
    name: "Swati Pathak",
    role: "QA Analyst",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-032",
    name: "Debjit Poddar",
    role: "Full Stack Developer",
    department: "Engineering Division",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-033",
    name: "Shreya Sikdar",
    role: "HR Associate",
    department: "Human Resources",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-034",
    name: "Anirban Bagchi",
    role: "Business Development Executive",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-035",
    name: "Rimpa Saha",
    role: "Customer Support Lead",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-036",
    name: "Arijit Pramanik",
    role: "Infrastructure Engineer",
    department: "IT Support",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-037",
    name: "Madhurima Dawn",
    role: "Copywriter",
    department: "Sales & Marketing",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-038",
    name: "Suvankar Kundu",
    role: "Graphic Designer",
    department: "Design Studio",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  },
  {
    id: "EMP-2026-039",
    name: "Trisha Dasgupta",
    role: "Project Coordinator",
    department: "Operations",
    companyName: "MKG Group",
    location: "Kolkata, West Bengal",
    officeStartTime: "09:00",
    officeClosingTime: "18:00",
    standardWorkingHours: 8,
  }
];

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [showAdminPortal, setShowAdminPortal] = useState<boolean>(false);
  const [showGitHubSync, setShowGitHubSync] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('mkg_authorized') === 'true';
  });
  const [employees, setEmployees] = useState<EmployeeInfo[]>(DEFAULT_EMPLOYEES);
  const [activeEmployeeId, setActiveEmployeeId] = useState<string>("EMP-2026-904");
  const [activeSheet, setActiveSheet] = useState<'dashboard' | number>('dashboard');
  const [dashboardMode, setDashboardMode] = useState<'organization' | 'individual' | 'salary'>('organization');
  const [selectedYear, setSelectedYear] = useState<number | undefined>(2026);
  const [allMonthsData, setAllMonthsData] = useState<{ [year: number]: { [employeeId: string]: { [key: number]: DayRecord[] } } }>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<EmployeeInfo | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [holidayType, setHolidayType] = useState<'wb' | 'armg'>(() => {
    return (localStorage.getItem('excel_attendance_holiday_type') as 'wb' | 'armg') || 'armg';
  });

  // Sync holidayType with localStorage
  useEffect(() => {
    localStorage.setItem('excel_attendance_holiday_type', holidayType);
  }, [holidayType]);

  // Auto dismiss intro screen after 2.8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  // Registration Form States
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('Engineering Division');
  const [newEmpLocation, setNewEmpLocation] = useState('Kolkata, West Bengal');
  const [newEmpStartTime, setNewEmpStartTime] = useState('09:00');
  const [newEmpEndTime, setNewEmpEndTime] = useState('18:00');
  const [newEmpJoiningDate, setNewEmpJoiningDate] = useState('2026-01-01');

  // Compute active employee and monthsData based on active employee ID
  const employee = employees.find(e => e.id === activeEmployeeId) || employees[0] || DEFAULT_EMPLOYEES[0];
  const monthsData = selectedYear ? (allMonthsData[selectedYear]?.[employee.id] || {}) : {};

  // Initialize the full workbook (supporting Cloud & Local Storage hybrid)
  useEffect(() => {
    const initializeData = async () => {
      if (isFirebaseConfigured()) {
        try {
          setIsSyncing(true);
          const fbEmployees = await dbFetchEmployees();
          if (fbEmployees && fbEmployees.length > 0) {
            setEmployees(fbEmployees);
            
            // Get active employee ID
            const savedActiveId = localStorage.getItem('excel_attendance_active_id') || fbEmployees[0].id;
            const activeExists = fbEmployees.some(e => e.id === savedActiveId);
            const nextActiveId = activeExists ? savedActiveId : fbEmployees[0].id;
            setActiveEmployeeId(nextActiveId);
            showToast("Successfully connected to Firebase Cloud Storage!", "success");
            return;
          } else {
            // First-time initialize Firebase with present client state or default records
            let initialEmployees = DEFAULT_EMPLOYEES;
            let initialAllData: { [year: number]: { [employeeId: string]: { [key: number]: DayRecord[] } } } = {};
            
            try {
              const saved = localStorage.getItem('excel_attendance_workbook_v5_mkg');
              if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.employees && parsed.allMonthsData) {
                  initialEmployees = parsed.employees;
                  // Handle migration of allMonthsData
                  const firstKey = Object.keys(parsed.allMonthsData)[0];
                  if (firstKey && !isNaN(parseInt(firstKey)) && parseInt(firstKey) > 2000) {
                    initialAllData = parsed.allMonthsData;
                  } else {
                    initialAllData = {
                      2026: parsed.allMonthsData
                    };
                  }
                  if (parsed.selectedYear) {
                    setSelectedYear(parsed.selectedYear);
                  }
                }
              }
            } catch (err) {
              console.error("Error loading local copy on cloud setup", err);
            }

            if (Object.keys(initialAllData).length === 0) {
              const defaultYearData: { [employeeId: string]: { [key: number]: DayRecord[] } } = {};
              DEFAULT_EMPLOYEES.forEach(emp => {
                const initialData: { [key: number]: DayRecord[] } = {};
                for (let m = 0; m < 12; m++) {
                  initialData[m] = generateRealisticAttendanceData(m, emp, 2026, holidayType);
                }
                defaultYearData[emp.id] = initialData;
              });
              initialAllData = {
                2026: defaultYearData
              };
            }

            await dbBulkSync(initialEmployees, initialAllData);
            setEmployees(initialEmployees);
            setAllMonthsData(initialAllData);
            setActiveEmployeeId(initialEmployees[0]?.id || "EMP-2026-904");
            showToast("Cloud DB initialized with 40-employee configuration!", "success");
            return;
          }
        } catch (err) {
          if (isOfflineError(err)) {
            console.warn("Failed to connect/initialize with Firestore: client is offline. Falling back to Local Storage.");
          } else {
            console.error("Failed to connect/initialize with Firestore:", err);
          }
          showToast("Cloud DB connection failed. Falling back to Local Storage.", "error");
        } finally {
          setIsSyncing(false);
        }
      }

      // Local storage fallback if Firebase isn't configured or load fails
      try {
        const saved = localStorage.getItem('excel_attendance_workbook_v5_mkg');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.employees && parsed.activeEmployeeId && parsed.allMonthsData) {
            setEmployees(parsed.employees);
            setActiveEmployeeId(parsed.activeEmployeeId);
            if (parsed.selectedYear) {
              setSelectedYear(parsed.selectedYear);
            }
            
            // Migrate format
            const firstKey = Object.keys(parsed.allMonthsData)[0];
            if (firstKey && !isNaN(parseInt(firstKey)) && parseInt(firstKey) > 2000) {
              setAllMonthsData(parsed.allMonthsData);
            } else {
              setAllMonthsData({
                2026: parsed.allMonthsData
              });
            }
            showToast("Successfully loaded saved employee records from local storage!", "success");
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load local storage workbook", e);
      }

      // Fallback: Default pre-generated records
      const defaultYearData: { [employeeId: string]: { [key: number]: DayRecord[] } } = {};
      DEFAULT_EMPLOYEES.forEach(emp => {
        const initialData: { [key: number]: DayRecord[] } = {};
        for (let m = 0; m < 12; m++) {
          initialData[m] = generateRealisticAttendanceData(m, emp, 2026, holidayType);
        }
        defaultYearData[emp.id] = initialData;
      });

      setAllMonthsData({
        2026: defaultYearData
      });
      setEmployees(DEFAULT_EMPLOYEES);
      setActiveEmployeeId("EMP-2026-904");
    };

    initializeData();
  }, []);

  // Helper to ensure that realistic baseline data is generated for a chosen year if missing in memory
  const ensureYearDataExists = (yr: number) => {
    if (!allMonthsData[yr]) {
      const yearData: { [employeeId: string]: { [key: number]: DayRecord[] } } = {};
      employees.forEach(emp => {
        const empData: { [key: number]: DayRecord[] } = {};
        for (let m = 0; m < 12; m++) {
          empData[m] = generateRealisticAttendanceData(m, emp, yr, holidayType);
        }
        yearData[emp.id] = empData;
      });
      
      const nextMonthsData = {
        ...allMonthsData,
        [yr]: yearData
      };
      setAllMonthsData(nextMonthsData);

      // Save updated data to localStorage immediately
      try {
        const payload = { employees, activeEmployeeId, allMonthsData: nextMonthsData, selectedYear: yr };
        localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
      } catch (e) {
        console.error("Local storage lazy year generate failed", e);
      }
    }
  };

  // Lazily load selected active employee attendance records from Firestore on selection / year change
  useEffect(() => {
    if (!activeEmployeeId || !selectedYear || !isFirebaseConfigured()) return;
    
    localStorage.setItem('excel_attendance_active_id', activeEmployeeId);

    const loadActiveEmployeeData = async () => {
      const currentEmp = employees.find(e => e.id === activeEmployeeId);
      if (!currentEmp) return;

      // Skip if already in memory
      if (allMonthsData[selectedYear]?.[activeEmployeeId] && Object.keys(allMonthsData[selectedYear][activeEmployeeId]).length === 12) {
        return;
      }

      try {
        setIsSyncing(true);
        const fetchedMonths: { [key: number]: DayRecord[] } = {};
        let missingAnyMonth = false;
        let anyFetchFailed = false;

        // Fetch 12 months in parallel, catching offline or transient errors safely
        const fetchPromises = Array.from({ length: 12 }, async (_, m) => {
          try {
            return await dbFetchAttendance(activeEmployeeId, m, selectedYear);
          } catch (err) {
            console.warn(`Error or offline fetching month ${m} for ${activeEmployeeId} year ${selectedYear}:`, err);
            anyFetchFailed = true;
            return null;
          }
        });
        const results = await Promise.all(fetchPromises);

        results.forEach((records, m) => {
          if (records) {
            fetchedMonths[m] = records;
          } else {
            missingAnyMonth = true;
          }
        });

        if (missingAnyMonth || anyFetchFailed) {
          // Attempt recovery from local storage fallback so edits are not overwritten
          let localAllMonthsData: typeof allMonthsData = {};
          try {
            const saved = localStorage.getItem('excel_attendance_workbook_v5_mkg');
            if (saved) {
              const parsed = JSON.parse(saved);
              if (parsed.allMonthsData) {
                // Check if it's the new year-nested structure or migrate
                const firstKey = Object.keys(parsed.allMonthsData)[0];
                if (firstKey && !isNaN(parseInt(firstKey)) && parseInt(firstKey) > 2000) {
                  localAllMonthsData = parsed.allMonthsData;
                } else {
                  localAllMonthsData = {
                    2026: parsed.allMonthsData
                  };
                }
              }
            }
          } catch (e) {
            console.error("Failed to read localStorage fallback", e);
          }

          const fallbackEmployeeData = localAllMonthsData[selectedYear]?.[activeEmployeeId] || allMonthsData[selectedYear]?.[activeEmployeeId] || {};

          const generatedMonths: { [key: number]: DayRecord[] } = {};
          for (let m = 0; m < 12; m++) {
            if (fetchedMonths[m]) {
              generatedMonths[m] = fetchedMonths[m];
            } else if (fallbackEmployeeData[m] && fallbackEmployeeData[m].length > 0) {
              generatedMonths[m] = fallbackEmployeeData[m];
            } else {
              const records = generateRealisticAttendanceData(m, currentEmp, selectedYear);
              generatedMonths[m] = records;
              if (isFirebaseConfigured() && !anyFetchFailed) {
                dbSaveAttendance(activeEmployeeId, m, records, selectedYear).catch(() => {});
              }
            }
          }
          setAllMonthsData(prev => ({
            ...prev,
            [selectedYear]: {
              ...(prev[selectedYear] || {}),
              [activeEmployeeId]: generatedMonths
            }
          }));
        } else {
          setAllMonthsData(prev => ({
            ...prev,
            [selectedYear]: {
              ...(prev[selectedYear] || {}),
              [activeEmployeeId]: fetchedMonths
            }
          }));
        }
      } catch (err) {
        console.error(`Error loading active employee attendance for year ${selectedYear}`, err);
        // Fully fall back to local storage in case of any unhandled exceptions
        try {
          const saved = localStorage.getItem('excel_attendance_workbook_v5_mkg');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.allMonthsData) {
              const firstKey = Object.keys(parsed.allMonthsData)[0];
              const localData = (firstKey && !isNaN(parseInt(firstKey)) && parseInt(firstKey) > 2000) 
                ? parsed.allMonthsData 
                : { 2026: parsed.allMonthsData };
              
              if (localData[selectedYear]?.[activeEmployeeId]) {
                setAllMonthsData(prev => ({
                  ...prev,
                  [selectedYear]: {
                    ...(prev[selectedYear] || {}),
                    [activeEmployeeId]: localData[selectedYear][activeEmployeeId]
                  }
                }));
              }
            }
          }
        } catch (localErr) {
          console.error("Critical fallback failure", localErr);
        }
      } finally {
        setIsSyncing(false);
      }
    };

    loadActiveEmployeeData();
  }, [activeEmployeeId, employees, selectedYear]);

  // Show a custom sliding toast
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Callback to update active holiday list type and automatically recalculate all employee sheets
  const handleUpdateHolidayType = (newType: 'wb' | 'armg') => {
    setHolidayType(newType);
    
    setAllMonthsData(prevAllMonths => {
      const updated = { ...prevAllMonths };
      Object.keys(updated).forEach(yrStr => {
        const yr = parseInt(yrStr);
        const yrData = { ...updated[yr] };
        
        Object.keys(yrData).forEach(empId => {
          const empMonths = { ...yrData[empId] };
          const employeeInfo = employees.find(e => e.id === empId);
          if (!employeeInfo) return;
          
          for (let m = 0; m < 12; m++) {
            if (empMonths[m]) {
              const holidaysList = getHolidaysForYear(yr, newType);
              empMonths[m] = empMonths[m].map(day => {
                const isSun = day.isSunday;
                const newHoliday = holidaysList[day.dateString];
                const isNewHoliday = !!newHoliday;
                
                let nextStatus = day.attendanceStatus;
                let inTime = day.inTime;
                let outTime = day.outTime;
                let breakTime = day.breakTime;
                
                // Sundays remain Weekly Off (WO)
                if (isSun) {
                  return {
                    ...day,
                    isHoliday: false,
                    holidayName: undefined,
                    holidayType: undefined,
                    attendanceStatus: 'WO' as const,
                    remarks: 'Weekly Off'
                  };
                }
                
                if (isNewHoliday) {
                  // Mark as Holiday (H) and clear worked hours
                  nextStatus = 'H';
                  inTime = '';
                  outTime = '';
                  breakTime = '';
                } else if (day.isHoliday && day.attendanceStatus === 'H') {
                  // Revert from holiday to Present (P) if it's no longer a holiday
                  nextStatus = 'P';
                  inTime = employeeInfo.officeStartTime;
                  outTime = employeeInfo.officeClosingTime;
                  breakTime = '01:00';
                }
                
                const merged = {
                  ...day,
                  isHoliday: isNewHoliday,
                  holidayName: newHoliday ? newHoliday.name : undefined,
                  holidayType: newHoliday ? newHoliday.type : undefined,
                  attendanceStatus: nextStatus,
                  inTime,
                  outTime,
                  breakTime,
                  remarks: isNewHoliday ? (newHoliday.name || 'Holiday') : (day.remarks === day.holidayName ? '' : day.remarks)
                };
                return recalculateDayStats(merged, employeeInfo);
              });
            }
          }
          yrData[empId] = empMonths;
        });
        updated[yr] = yrData;
      });

      // Sync updated workbook to localStorage immediately
      try {
        const payload = { employees, activeEmployeeId, allMonthsData: updated, selectedYear };
        localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
      } catch (e) {
        console.error("Failed to auto-save updated holiday scheme to local storage", e);
      }

      return updated;
    });
    
    showToast(`Successfully applied ${newType === 'armg' ? 'M/S. A R M G & ASSOCIATES (2026-27)' : 'West Bengal Public Holidays'} to all employee sheets!`, "success");
  };

  // Auto-save workbook to localStorage on any state changes
  useEffect(() => {
    if (employees.length > 0 && Object.keys(allMonthsData).length > 0) {
      try {
        const payload = { employees, activeEmployeeId, allMonthsData, selectedYear };
        localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
      } catch (e) {
        console.error("Auto save to local storage failed", e);
      }
    }
  }, [employees, activeEmployeeId, allMonthsData, selectedYear]);

  // Global manual save action
  const handleSaveWorkbook = async () => {
    try {
      const payload = { employees, activeEmployeeId, allMonthsData, selectedYear };
      localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
      
      if (isFirebaseConfigured()) {
        setIsSyncing(true);
        await dbBulkSync(employees, allMonthsData);
        showToast("Workbook saved to cloud & synchronized locally!", "success");
      } else {
        showToast("All employee sheets saved! Persistent local storage synchronized.", "success");
      }
    } catch (err) {
      showToast("Failed to save workbook. Storage limit exceeded.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Reset to original preset database
  const handleResetWorkbook = async () => {
    if (window.confirm("Are you sure you want to reset the workbook? This will overwrite all custom employee registrations and attendance edits with the default 40-employee preset.")) {
      const defaultYearData: { [employeeId: string]: { [key: number]: DayRecord[] } } = {};
      DEFAULT_EMPLOYEES.forEach(emp => {
        const initialData: { [key: number]: DayRecord[] } = {};
        for (let m = 0; m < 12; m++) {
          initialData[m] = generateRealisticAttendanceData(m, emp, 2026);
        }
        defaultYearData[emp.id] = initialData;
      });

      const initialAllData = {
        2026: defaultYearData
      };

      setAllMonthsData(initialAllData);
      setSelectedYear(2026);
      setEmployees(DEFAULT_EMPLOYEES);
      setActiveEmployeeId("EMP-2026-904");
      localStorage.removeItem('excel_attendance_workbook_v5_mkg');
      
      if (isFirebaseConfigured()) {
        try {
          setIsSyncing(true);
          await dbBulkSync(DEFAULT_EMPLOYEES, initialAllData);
          showToast("Cloud DB and Local Storage reset to default 40-employee configuration.", "info");
        } catch (err) {
          showToast("Local Storage reset, but failed to sync with Cloud DB.", "error");
        } finally {
          setIsSyncing(false);
        }
      } else {
        showToast("Workbook reset to default 40-employee configuration.", "info");
      }
    }
  };

  // Export entire state as a download JSON file
  const handleExportWorkbook = () => {
    try {
      const payload = {
        title: "MKG GROUPS HR ABHIU - 2026",
        exportDate: new Date().toISOString(),
        employees,
        activeEmployeeId,
        allMonthsData
      };
      
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MKG_GROUPS_HR_ABHIU_Workbook_2026.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showToast("Workbook JSON exported successfully!", "success");
    } catch (err) {
      showToast("Export failed.", "error");
    }
  };

  // Import workbook from JSON
  const handleImportWorkbook = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.employees && parsed.activeEmployeeId && parsed.allMonthsData) {
          setEmployees(parsed.employees);
          setActiveEmployeeId(parsed.activeEmployeeId);
          setAllMonthsData(parsed.allMonthsData);
          
          if (isFirebaseConfigured()) {
            try {
              setIsSyncing(true);
              await dbBulkSync(parsed.employees, parsed.allMonthsData);
              showToast(`Imported workbook and synced ${parsed.employees.length} employees to Cloud!`, "success");
            } catch (fbErr) {
              showToast("Imported successfully to local storage, but cloud sync failed.", "error");
            } finally {
              setIsSyncing(false);
            }
          } else {
            showToast(`Successfully imported complete workbook with ${parsed.employees.length} employees!`, "success");
          }
        } else if (parsed.employee && parsed.monthsData) {
          const newEmp = parsed.employee;
          setEmployees([newEmp]);
          setActiveEmployeeId(newEmp.id);
          setAllMonthsData({ [newEmp.id]: parsed.monthsData });
          
          if (isFirebaseConfigured()) {
            try {
              setIsSyncing(true);
              await dbSaveEmployee(newEmp);
              for (let m = 0; m < 12; m++) {
                await dbSaveAttendance(newEmp.id, m, parsed.monthsData[m]);
              }
              showToast(`Imported ${newEmp.name} and synced to Cloud!`, "success");
            } catch (fbErr) {
              showToast("Imported successfully to local storage, but cloud sync failed.", "error");
            } finally {
              setIsSyncing(false);
            }
          } else {
            showToast(`Successfully imported legacy sheet for ${newEmp.name}!`, "success");
          }
        } else {
          showToast("Invalid file format. Must contain employees and months data.", "error");
        }
      } catch (err) {
        showToast("Failed to parse JSON file.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // clear input
  };

  // Synchronize employee profile changes
  const handleUpdateEmployee = async (updated: EmployeeInfo) => {
    const nextEmployees = employees.map(e => e.id === updated.id ? updated : e);
    setEmployees(nextEmployees);
    
    // Recalculate working hours for all days in all months across all years with new timings
    const nextMonthsData = { ...allMonthsData };
    Object.keys(nextMonthsData).forEach(yrStr => {
      const yr = parseInt(yrStr);
      const employeesData = nextMonthsData[yr];
      if (employeesData && employeesData[updated.id]) {
        const updatedMonths = { ...employeesData[updated.id] };
        Object.keys(updatedMonths).forEach(key => {
          const mIdx = Number(key);
          const days = updatedMonths[mIdx] || [];
          updatedMonths[mIdx] = days.map(d => recalculateDayStats(d, updated));
        });
        nextMonthsData[yr] = {
          ...employeesData,
          [updated.id]: updatedMonths
        };
      }
    });
    
    setAllMonthsData(nextMonthsData);

    // Sync to local storage immediately
    try {
      const payload = { employees: nextEmployees, activeEmployeeId, allMonthsData: nextMonthsData, selectedYear };
      localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
    } catch (e) {
      console.error("Local storage employee update failed", e);
    }

    if (isFirebaseConfigured() && selectedYear) {
      try {
        setIsSyncing(true);
        await dbSaveEmployee(updated);
        // Save months for selectedYear in background
        const currentYearMonths = nextMonthsData[selectedYear]?.[updated.id] || {};
        Object.keys(currentYearMonths).forEach(key => {
          const mIdx = Number(key);
          dbSaveAttendance(updated.id, mIdx, currentYearMonths[mIdx], selectedYear).catch(console.error);
        });
        showToast("Employee profile and timesheets updated & saved to Cloud!", "success");
      } catch (err) {
        showToast("Profile updated locally, but Cloud sync failed.", "error");
      } finally {
        setIsSyncing(false);
      }
    } else {
      showToast("Employee profile updated! All monthly calendars and registers recalculated.", "success");
    }
  };
  
  // Delete an employee from the registry and workbook
  const handleDeleteEmployee = (idToDelete: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Prevent switching to employee on click
    
    const empToDelete = employees.find(emp => emp.id === idToDelete);
    if (!empToDelete) return;

    setEmployeeToDelete(empToDelete);
  };

  const handleConfirmDeleteEmployee = async () => {
    if (!employeeToDelete) return;
    const idToDelete = employeeToDelete.id;
    const remainingEmployees = employees.filter(emp => emp.id !== idToDelete);
    
    if (remainingEmployees.length === 0) {
      showToast("Cannot delete the last remaining employee. Keep at least one record.", "error");
      setEmployeeToDelete(null);
      return;
    }

    const deletedName = employeeToDelete.name;

    // Instantly close the delete modal interface so the UI feels perfectly snappy and responsive
    setEmployeeToDelete(null);

    setEmployees(remainingEmployees);

    // Clean up allMonthsData across all years
    const nextMonthsData = { ...allMonthsData };
    Object.keys(nextMonthsData).forEach(yrStr => {
      const yr = parseInt(yrStr);
      if (nextMonthsData[yr]) {
        const updatedYearData = { ...nextMonthsData[yr] };
        delete updatedYearData[idToDelete];
        nextMonthsData[yr] = updatedYearData;
      }
    });
    setAllMonthsData(nextMonthsData);

    // If we deleted the active employee, switch to another
    const nextActiveId = activeEmployeeId === idToDelete ? remainingEmployees[0].id : activeEmployeeId;
    if (activeEmployeeId === idToDelete) {
      setActiveEmployeeId(nextActiveId);
    }

    // Sync to local storage immediately
    try {
      const payload = { employees: remainingEmployees, activeEmployeeId: nextActiveId, allMonthsData: nextMonthsData, selectedYear };
      localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
    } catch (e) {
      console.error("Local storage delete employee update failed", e);
    }

    if (isFirebaseConfigured()) {
      try {
        setIsSyncing(true);
        await dbDeleteEmployee(idToDelete);
        showToast(`Permanently deleted employee: ${deletedName} from Cloud and local storage`, "info");
      } catch (err) {
        showToast(`Deleted employee locally, but Cloud removal failed.`, "error");
      } finally {
        setIsSyncing(false);
      }
    } else {
      showToast(`Permanently deleted employee: ${deletedName}`, "info");
    }
  };

  // Update days for a specific month
  const handleUpdateDaysForMonth = (monthIdx: number, updatedDays: DayRecord[]) => {
    if (!selectedYear) return;
    const nextMonthsData = {
      ...allMonthsData,
      [selectedYear]: {
        ...(allMonthsData[selectedYear] || {}),
        [activeEmployeeId]: {
          ...(allMonthsData[selectedYear]?.[activeEmployeeId] || {}),
          [monthIdx]: updatedDays
        }
      }
    };

    setAllMonthsData(nextMonthsData);

    // Sync to local storage immediately
    try {
      const payload = { employees, activeEmployeeId, allMonthsData: nextMonthsData, selectedYear };
      localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
    } catch (e) {
      console.error("Local storage auto-save failed", e);
    }

    if (isFirebaseConfigured()) {
      dbSaveAttendance(activeEmployeeId, monthIdx, updatedDays, selectedYear).catch(err => {
        console.error("Firestore write failed", err);
        showToast("Auto-save to cloud failed.", "error");
      });
    }
  };

  // Ribbon Toolbar operation: Bulk action triggers
  const handleBulkAction = (actionType: 'fill-present' | 'clear' | 'random-late' | 'random-ot') => {
    if (activeSheet === 'dashboard') {
      showToast("Please select a specific Month sheet tab at the bottom to perform operations.", "info");
      return;
    }

    const mIdx = activeSheet as number;
    const currentDays = monthsData[mIdx] || [];
    
    let updated = [...currentDays];

    if (actionType === 'fill-present') {
      updated = updated.map(day => {
        if (day.isSunday || day.isHoliday) return day;
        
        const merged = {
          ...day,
          attendanceStatus: 'P' as const,
          inTime: employee.officeStartTime,
          outTime: employee.officeClosingTime,
          breakTime: '01:00',
          remarks: 'Present (Bulk Auto-Fill)'
        };
        return recalculateDayStats(merged, employee);
      });
      showToast(`Marked all weekdays of ${MONTH_NAMES[mIdx]} as Present (P).`, "success");
    } else if (actionType === 'clear') {
      updated = generateMonthRecords(mIdx, employee, selectedYear || 2026, holidayType);
      showToast(`Cleared all attendance logs for ${MONTH_NAMES[mIdx]} sheet.`, "info");
    } else if (actionType === 'random-late') {
      let count = 0;
      updated = updated.map(day => {
        if (['P', 'WFH', 'OD'].includes(day.attendanceStatus) && !day.isSunday && !day.isHoliday) {
          if (Math.random() > 0.7) {
            count++;
            const merged = {
              ...day,
              inTime: '09:24', // 9 minutes past grace
              remarks: 'Late arrival (Traffic)'
            };
            return recalculateDayStats(merged, employee);
          }
        }
        return day;
      });
      showToast(`Injected ${count} late arrivals to demonstrate compliance rules in ${MONTH_NAMES[mIdx]}.`, "success");
    } else if (actionType === 'random-ot') {
      let count = 0;
      updated = updated.map(day => {
        if (day.attendanceStatus === 'P') {
          if (Math.random() > 0.65) {
            count++;
            const merged = {
              ...day,
              outTime: '19:45', // 1h 45m overtime
              remarks: 'Overtime: Project delivery rush'
            };
            return recalculateDayStats(merged, employee);
          }
        }
        return day;
      });
      showToast(`Added overtime hours to ${count} days in ${MONTH_NAMES[mIdx]} for visualization.`, "success");
    }

    handleUpdateDaysForMonth(mIdx, updated);
  };

  const handleNavigateToMonth = (monthIdx: number) => {
    setActiveSheet(monthIdx);
  };

  // Helper to calculate the live annual attendance percentage for an employee in the list
  const getEmployeeAttendancePercentage = (empId: string): number => {
    const empMonths = allMonthsData[empId];
    if (!empMonths) return 100;
    
    let totalWorkingDays = 0;
    let totalAttendanceCount = 0;
    
    for (let m = 0; m < 12; m++) {
      const days = empMonths[m] || [];
      totalWorkingDays += days.filter(d => !d.isSunday && !d.isHoliday).length;
      
      const pCount = days.filter(d => d.attendanceStatus === 'P').length;
      const wfhCount = days.filter(d => d.attendanceStatus === 'WFH').length;
      const odCount = days.filter(d => d.attendanceStatus === 'OD').length;
      const hdCount = days.filter(d => d.attendanceStatus === 'HD').length;
      totalAttendanceCount += (pCount + wfhCount + odCount + hdCount * 0.5);
    }
    
    return totalWorkingDays > 0 
      ? Math.round((totalAttendanceCount / totalWorkingDays) * 1000) / 10 
      : 100;
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    emp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <AnimatePresence mode="wait">
        {showIntro && (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 z-55 bg-[#0b0f19] flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Ambient background gradients */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,58,138,0.25)_0%,rgba(2,6,23,0.98)_100%)] pointer-events-none" />
            
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.6, ease: "easeOut" }}
              className="absolute w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" 
            />

            <div className="relative flex flex-col items-center max-w-md px-6 text-center z-10 select-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4"
              >
                <div className="bg-blue-600/20 text-blue-400 p-4 rounded-3xl border border-blue-500/30 inline-block shadow-2xl shadow-blue-500/10 backdrop-blur-md">
                  <Building className="w-12 h-12" />
                </div>
              </motion.div>

              {/* Company Title */}
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-5xl font-black text-white tracking-widest uppercase drop-shadow-lg"
              >
                MKG Groups
              </motion.h1>

              {/* Decorative separator line */}
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "140px" }}
                transition={{ duration: 0.8, delay: 0.6, ease: "easeInOut" }}
                className="h-[3px] bg-gradient-to-r from-transparent via-[#1e40af] to-transparent my-4"
              />

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-[10px] sm:text-xs text-slate-300 font-extrabold uppercase tracking-[0.25em] leading-relaxed"
              >
                Enterprise Workspace & Attendance Portal
              </motion.p>

              {/* Progress indicator */}
              <div className="mt-12 w-56">
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/80 p-[1px]">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.4, ease: "easeInOut" }}
                    className="h-full bg-gradient-to-r from-[#1e40af] to-indigo-500 rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center mt-2.5 text-[9px] font-mono font-black text-slate-500 tracking-wider">
                  <span>SYSTEM ONLINE</span>
                  <span>v3.4 PRO</span>
                </div>
              </div>

              {/* Skip Intro button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                whileHover={{ opacity: 1, scale: 1.05 }}
                onClick={() => setShowIntro(false)}
                className="mt-10 px-4 py-1.5 rounded-full border border-slate-800 text-[10px] text-slate-400 font-extrabold tracking-widest uppercase hover:bg-slate-900/60 hover:text-white transition duration-150 cursor-pointer"
              >
                Skip Intro
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isAuthenticated ? (
        <div className="min-h-screen bg-[#f1f5f9] flex flex-col justify-between font-sans select-none overflow-hidden relative" id="excel-applet-shell">
        
        {/* Top Section - Excel ribbon structure */}
        <div className="flex flex-col shrink-0">
          <ExcelHeader 
            employee={employee}
            onUpdateEmployee={handleUpdateEmployee}
            onSave={handleSaveWorkbook}
            onReset={handleResetWorkbook}
            onExport={handleExportWorkbook}
            onImport={handleImportWorkbook}
            onBulkAction={handleBulkAction}
            onLogout={() => {
              setIsAuthenticated(false);
              localStorage.removeItem('mkg_authorized');
              showToast("Workbook Database secured and locked successfully.", "info");
            }}
            onOpenGitHubSync={() => setShowGitHubSync(true)}
          />
        </div>

      {/* Main Split Layout: Sidebar Registry on Left + Active Sheet Canvas on Right */}
      <div className="grow flex overflow-hidden relative">
        
        {/* Left Sidebar - Employee Register & Sheet Selector */}
        {isSidebarOpen ? (
          <aside className="w-80 shrink-0 bg-white border-r border-[#e2e8f0] flex flex-col h-full z-10 transition-all duration-200" id="employee-registry-sidebar">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-[#e2e8f0] flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-[#1e40af]" />
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Employee Registry</span>
                <span className="bg-[#1e40af] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full font-mono">
                  {employees.length}
                </span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 hover:bg-slate-200 rounded text-slate-500 transition cursor-pointer"
                title="Collapse Panel"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Register Action Button */}
            <div className="p-3 border-b border-[#e2e8f0] bg-slate-50/50 shrink-0">
              <button
                onClick={() => {
                  // Generate an intelligent starting default ID
                  const randomNum = Math.floor(100 + Math.random() * 900);
                  setNewEmpId(`EMP-2026-${randomNum}`);
                  setIsRegisterModalOpen(true);
                }}
                className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white font-semibold text-xs py-2 px-3 rounded-lg transition-all duration-150 flex items-center justify-center space-x-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register New Employee</span>
              </button>
            </div>

            {/* Search Input Box */}
            <div className="p-3 border-b border-[#e2e8f0] shrink-0">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name, ID, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-[#1e40af] focus:bg-white"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 font-bold text-xs"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Cloud Storage / Firebase Integration Sync Panel */}
            <div className="p-3 bg-slate-50/80 border-b border-slate-200 shrink-0">
              <div className="bg-white rounded-lg border border-slate-200 p-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {isFirebaseConfigured() ? (
                      <div className="flex items-center space-x-1.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <Cloud className="w-4 h-4 text-emerald-600" />
                        <span className="text-[11px] font-bold text-slate-700">Cloud Sync Connected</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1.5">
                        <CloudOff className="w-4 h-4 text-slate-400" />
                        <span className="text-[11px] font-bold text-slate-500">Local Storage Only</span>
                      </div>
                    )}
                  </div>
                  
                  {isFirebaseConfigured() && (
                    <button
                      onClick={handleSaveWorkbook}
                      disabled={isSyncing}
                      className={`p-1 text-slate-500 hover:text-[#1e40af] hover:bg-slate-100 rounded transition duration-150 cursor-pointer ${isSyncing ? 'animate-spin text-[#1e40af]' : ''}`}
                      title="Force Sync with Firestore Cloud Database"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {!isFirebaseConfigured() ? (
                  <div className="mt-2 text-[10px] text-slate-400 leading-normal bg-slate-50 p-2 rounded">
                    Firebase Cloud integration is ready! Supply your Firebase credentials inside your environment parameters to unlock real-time cloud sync.
                  </div>
                ) : (
                  <div className="mt-1.5 text-[9px] font-mono text-emerald-600 flex justify-between items-center bg-emerald-50/50 px-1.5 py-0.5 rounded border border-emerald-100">
                    <span>DB PERSISTENCE STATUS</span>
                    {isSyncing ? <span className="font-bold">SYNCING...</span> : <span>SYNCED</span>}
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable List of 40+ Employees */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-slate-50/20">
              {filteredEmployees.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No records match "{searchQuery}"
                </div>
              ) : (
                filteredEmployees.map((emp) => {
                  const isActive = emp.id === activeEmployeeId;
                  const pct = getEmployeeAttendancePercentage(emp.id);
                  const initials = emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                  
                  // Color code the attendance percentage badge
                  let pctColor = "bg-rose-50 text-rose-700 border-rose-100";
                  if (pct >= 95) pctColor = "bg-blue-50 text-[#1e40af] border-blue-100";
                  else if (pct >= 85) pctColor = "bg-amber-50 text-amber-700 border-amber-100";

                  return (
                    <div
                      key={emp.id}
                      className={`w-full flex items-center transition duration-150 relative group ${
                        isActive 
                          ? 'bg-blue-50/50 border-l-4 border-l-[#1e40af]' 
                          : 'hover:bg-slate-100/60 border-l-4 border-l-transparent'
                      }`}
                    >
                      <button
                        onClick={() => {
                          setActiveEmployeeId(emp.id);
                          showToast(`Switched active sheet to ${emp.name} (${emp.id})`, "info");
                        }}
                        className="flex-1 text-left p-3 flex items-center space-x-3 cursor-pointer min-w-0"
                      >
                        {/* Avatar with Initials */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${
                          isActive ? 'bg-[#1e40af] text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {initials}
                        </div>

                        {/* Info Details */}
                        <div className="flex-1 min-w-0 pr-10">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`text-xs font-bold truncate block ${isActive ? 'text-[#1e40af]' : 'text-slate-700'}`}>
                              {emp.name}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-1 py-0.5 rounded border shrink-0 ${pctColor}`}>
                              {pct}%
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                            {emp.id} • {emp.role}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate font-mono mt-0.5">
                            {emp.department}
                          </div>
                        </div>
                      </button>

                      {/* Hover Delete Action Button */}
                      <button
                        onClick={(e) => handleDeleteEmployee(emp.id, e)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-white border border-slate-150 hover:border-red-200 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-150 md:opacity-0 md:group-hover:opacity-100 opacity-70 hover:opacity-100 shadow-xs cursor-pointer z-10"
                        title={`Delete ${emp.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        ) : (
          /* Sidebar Collapsed Rail */
          <div className="w-11 shrink-0 bg-white border-r border-[#e2e8f0] flex flex-col items-center py-4 space-y-4 shrink-0">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition cursor-pointer"
              title="Expand Registry"
            >
              <Users className="w-4.5 h-4.5 text-[#1e40af]" />
            </button>
            <div className="text-[10px] font-bold text-slate-400 tracking-widest writing-vertical uppercase select-none mt-4 rotate-180 flex items-center justify-center">
              <span>Registry</span>
            </div>
          </div>
        )}

        {/* Right Workspace Container with TOP Worksheet Tab Bar (Moved from bottom for peak visibility) */}
        <div className="flex-1 flex flex-col overflow-hidden" id="excel-right-workspace-container">
          
          {/* Calendar Year and Month Worksheet Selector Ribbon Bar */}
          <div className="bg-white border-b border-[#e2e8f0] px-4 py-3 flex flex-wrap items-center justify-between gap-4 select-none shrink-0 shadow-2xs" id="excel-year-month-selector-ribbon">
            <div className="flex flex-wrap items-center gap-4">
              {/* Year Select Dropdown */}
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 select-none">
                  <Calendar className="w-3.5 h-3.5 text-[#1e40af]" /> Select Year:
                </span>
                <select
                  value={selectedYear || ''}
                  onChange={(e) => {
                    const yr = e.target.value ? parseInt(e.target.value) : undefined;
                    setSelectedYear(yr);
                    if (yr) {
                      ensureYearDataExists(yr);
                    }
                  }}
                  className="bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-[#1e40af] rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-3xs cursor-pointer min-w-[140px]"
                >
                  <option value="">-- Select Year --</option>
                  {[2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map(yr => (
                    <option key={yr} value={yr}>📅 Year {yr}</option>
                  ))}
                </select>
              </div>

              {/* Month Select Dropdown - ONLY appears after Year is selected! */}
              {selectedYear ? (
                <div className="flex items-center space-x-2 animate-fade-in">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 select-none">
                    <Sliders className="w-3.5 h-3.5 text-emerald-600" /> Active Sheet:
                  </span>
                  <select
                    value={activeSheet === 'dashboard' ? 'dashboard' : activeSheet}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'dashboard') {
                        setActiveSheet('dashboard');
                      } else {
                        setActiveSheet(parseInt(val));
                      }
                    }}
                    className="bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-emerald-700 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-3xs cursor-pointer min-w-[210px]"
                  >
                    <option value="dashboard">📊 Complete Annual Dashboard</option>
                    {MONTH_NAMES.map((month, idx) => (
                      <option key={month} value={idx}>📄 {month} {selectedYear} Worksheet</option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            {/* Live Indicator Details */}
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="text-slate-400 font-semibold uppercase tracking-wider select-none">Current State:</span>
              <span className="font-extrabold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md font-mono border border-slate-150 flex items-center gap-1.5 select-none">
                <span className={`w-1.5 h-1.5 rounded-full ${selectedYear ? 'bg-emerald-500' : 'bg-rose-400'}`}></span>
                {selectedYear ? `${selectedYear} • ` : 'No Year Selected • '}
                {selectedYear ? (activeSheet === 'dashboard' ? 'Annual Dashboard' : MONTH_NAMES[activeSheet as number]) : 'Workbook Locked'}
              </span>
            </div>
          </div>

          {/* TOP Worksheet Tab Navigation Bar */}
          {selectedYear ? (
            <div className="bg-[#f8fafc] border-b border-[#e2e8f0] h-11 flex items-center shrink-0 justify-between px-4 select-none" id="excel-top-sheet-tabs-bar">
              <div className="flex items-center space-x-0.5 overflow-x-auto scrollbar-none max-w-[85%]">
                
                {/* Dashboard Tab */}
                <button
                  onClick={() => setActiveSheet('dashboard')}
                  className={`px-4 h-11 flex items-center space-x-1.5 text-xs font-bold transition duration-150 relative border-r border-[#e2e8f0] shrink-0 select-none cursor-pointer ${
                    activeSheet === 'dashboard' 
                      ? 'bg-white text-[#1e40af] border-b-2 border-b-[#1e40af] font-extrabold shadow-xs' 
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                  id="tab-sheet-dashboard"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>

                {/* Admin Portal Tab */}
                <button
                  onClick={() => {
                    setShowAdminPortal(true);
                    showToast("Opening secure Admin Edit Portal...", "info");
                  }}
                  className="px-4.5 h-11 flex items-center space-x-1.5 text-xs font-bold transition duration-150 relative border-r border-[#e2e8f0] shrink-0 select-none cursor-pointer text-amber-600 hover:bg-amber-50/65"
                  id="tab-sheet-admin-edit"
                  title="Master Admin Edit Portal"
                >
                  <Sliders className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  <span className="font-extrabold">🔑 Admin Edit Portal</span>
                </button>

                {/* Month Tabs */}
                {MONTH_NAMES.map((month, idx) => {
                  const isActive = activeSheet === idx;
                  return (
                    <button
                      key={month}
                      onClick={() => setActiveSheet(idx)}
                      className={`px-4.5 h-11 flex items-center space-x-1 text-xs font-bold transition duration-150 relative border-r border-[#e2e8f0] shrink-0 select-none cursor-pointer ${
                        isActive 
                          ? 'bg-white text-[#1e40af] border-b-2 border-b-[#1e40af] font-extrabold shadow-xs' 
                          : 'text-slate-600 hover:bg-slate-200/60'
                      }`}
                      id={`tab-sheet-${idx}`}
                    >
                      <span>{month}</span>
                    </button>
                  );
                })}

                {/* Extra Excel Plus Button */}
                <button
                  onClick={() => {
                    showToast(`Excel Sheet Limit reached for ${selectedYear}. Custom sheets can be imported via JSON schema.`, "info");
                  }}
                  className="px-3.5 h-11 flex items-center text-slate-500 hover:bg-slate-200/60 border-r border-slate-300 shrink-0 cursor-pointer"
                  title="Insert New Worksheet"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Top Navigation helpers */}
              <div className="hidden sm:flex items-center space-x-1 text-[11px] font-bold text-slate-500 select-none">
                <button
                  onClick={() => {
                    if (activeSheet === 'dashboard') {
                      setActiveSheet(11);
                    } else if (activeSheet === 0) {
                      setActiveSheet('dashboard');
                    } else {
                      setActiveSheet((activeSheet as number) - 1);
                    }
                  }}
                  className="p-1 hover:bg-slate-200 rounded transition cursor-pointer"
                  title="Previous sheet"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                
                <span className="px-1.5 uppercase font-extrabold tracking-wider text-[9px] text-slate-400">Tabs Navigation</span>
                
                <button
                  onClick={() => {
                    if (activeSheet === 'dashboard') {
                      setActiveSheet(0);
                    } else if (activeSheet === 11) {
                      setActiveSheet('dashboard');
                    } else {
                      setActiveSheet((activeSheet as number) + 1);
                    }
                  }}
                  className="p-1 hover:bg-slate-200 rounded transition cursor-pointer"
                  title="Next sheet"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Right Workspace Canvas Area */}
          <main className="flex-1 overflow-y-auto bg-[#f1f5f9] p-4 relative focus:outline-hidden" id="excel-sheet-content-canvas">
            <div className="bg-white rounded-lg shadow-xs border border-[#e2e8f0] min-h-[calc(100vh-220px)] max-w-7xl mx-auto overflow-hidden">
              
              {!selectedYear ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-linear-to-b from-slate-50 to-white min-h-[calc(100vh-250px)]">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm border border-blue-100/50">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 tracking-tight">No Calendar Year Selected</h3>
                  <p className="text-slate-500 text-sm max-w-sm mt-2 leading-relaxed">
                    Please choose a calendar year from the selection dropdown above to unlock the attendance worksheets, registry, and enterprise dashboard reports.
                  </p>
                  
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    {[2025, 2026, 2027].map(yr => (
                      <button
                        key={yr}
                        onClick={() => {
                          setSelectedYear(yr);
                          ensureYearDataExists(yr);
                          showToast(`Loaded and unlocked year ${yr} workbook!`, "success");
                        }}
                        className="px-4 py-2 border border-slate-200 hover:border-blue-500 hover:text-blue-600 text-xs font-bold text-slate-600 rounded-lg bg-white shadow-3xs cursor-pointer transition"
                      >
                        📅 Load Year {yr}
                      </button>
                    ))}
                  </div>
                </div>
              ) : activeSheet === 'dashboard' ? (
                <div className="flex flex-col h-full bg-white">
                  {/* Switcher Tabs inside the container */}
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex flex-col sm:flex-row justify-between items-center gap-2 shrink-0">
                    <div className="flex items-center space-x-2">
                      <Building className="w-4 h-4 text-[#1e40af]" />
                      <span className="text-xs font-black text-slate-700 tracking-tight">MKG Groups™ Workspace Portal</span>
                    </div>
                    <div className="bg-slate-200 p-0.5 rounded-lg flex space-x-1 shrink-0">
                      <button
                        onClick={() => setDashboardMode('organization')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                          dashboardMode === 'organization'
                            ? 'bg-[#1e40af] text-white shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        🏢 Organization Portal
                      </button>
                      <button
                        onClick={() => setDashboardMode('salary')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                          dashboardMode === 'salary'
                            ? 'bg-emerald-700 text-white shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        💰 Salary & Compensation
                      </button>
                      <button
                        onClick={() => setDashboardMode('individual')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                          dashboardMode === 'individual'
                            ? 'bg-[#1e40af] text-white shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        👤 Individual Analytics
                      </button>
                    </div>
                  </div>

                  {dashboardMode === 'organization' ? (
                    <PeopleStrongDashboard 
                      employees={employees}
                      allMonthsData={selectedYear ? (allMonthsData[selectedYear] || {}) : {}}
                      setAllMonthsData={(action) => {
                        setAllMonthsData(prev => {
                          const targetYear = selectedYear || 2026;
                          const yearData = prev[targetYear] || {};
                          
                          let nextYearData;
                          if (typeof action === 'function') {
                            nextYearData = (action as any)(yearData);
                          } else {
                            nextYearData = action;
                          }
                          
                          const nextData = {
                            ...prev,
                            [targetYear]: nextYearData
                          };
                          
                          // Sync to local storage immediately
                          try {
                            const payload = { employees, activeEmployeeId, allMonthsData: nextData, selectedYear };
                            localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
                          } catch (e) {
                            console.error("Local storage wrapper update failed", e);
                          }
                          
                          return nextData;
                        });
                      }}
                      setEmployees={setEmployees}
                      activeEmployeeId={activeEmployeeId}
                      setActiveEmployeeId={setActiveEmployeeId}
                      onNavigateToMonth={handleNavigateToMonth}
                      showToast={showToast}
                      onDeleteEmployee={handleDeleteEmployee}
                    />
                  ) : dashboardMode === 'salary' ? (
                    <SalaryCompensationPortal 
                      employees={employees}
                      allMonthsData={selectedYear ? (allMonthsData[selectedYear] || {}) : {}}
                      setEmployees={setEmployees}
                      showToast={showToast}
                      onNavigateToMonth={handleNavigateToMonth}
                    />
                  ) : (
                    <DashboardView 
                      employee={employee}
                      monthsData={monthsData}
                      onNavigateToMonth={handleNavigateToMonth}
                      selectedYear={selectedYear || 2026}
                    />
                  )}
                </div>
              ) : (
                <MonthSheetView 
                  monthIndex={activeSheet as number}
                  employee={employee}
                  days={monthsData[activeSheet as number] || []}
                  onUpdateDays={(updated) => handleUpdateDaysForMonth(activeSheet as number, updated)}
                  selectedYear={selectedYear || 2026}
                  holidayType={holidayType}
                />
              )}

            </div>
          </main>
        </div>
      </div>

      {/* Employee Registration Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-scale-up">
            <div className="bg-[#1e40af] text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span className="font-bold text-sm tracking-wide">Register New Employee</span>
              </div>
              <button 
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newEmpName.trim() || !newEmpId.trim() || !newEmpRole.trim()) {
                showToast("Please fill in all required fields.", "error");
                return;
              }

              // Check if ID already exists
              if (employees.some(emp => emp.id.toUpperCase() === newEmpId.trim().toUpperCase())) {
                showToast(`Employee with ID ${newEmpId.trim()} already exists!`, "error");
                return;
              }

              const newEmployeeObj: EmployeeInfo = {
                id: newEmpId.trim(),
                name: newEmpName.trim(),
                role: newEmpRole.trim(),
                department: newEmpDept,
                companyName: employee.companyName || "MKG Group",
                location: newEmpLocation.trim(),
                officeStartTime: newEmpStartTime,
                officeClosingTime: newEmpEndTime,
                standardWorkingHours: 8,
                joiningDate: newEmpJoiningDate || "2026-01-01",
              };

              // Generate realistic 12-month data for them for the selected year
              const targetYear = selectedYear || 2026;
              const initialData: { [key: number]: DayRecord[] } = {};
              for (let m = 0; m < 12; m++) {
                initialData[m] = generateRealisticAttendanceData(m, newEmployeeObj, targetYear);
              }

              const nextEmployees = [...employees, newEmployeeObj];
              const nextAllMonthsData = {
                ...allMonthsData,
                [targetYear]: {
                  ...(allMonthsData[targetYear] || {}),
                  [newEmployeeObj.id]: initialData
                }
              };

              setEmployees(nextEmployees);
              setAllMonthsData(nextAllMonthsData);
              setActiveEmployeeId(newEmployeeObj.id);
              setIsRegisterModalOpen(false);

              // Sync to local storage backup immediately
              try {
                const payload = { employees: nextEmployees, activeEmployeeId: newEmployeeObj.id, allMonthsData: nextAllMonthsData, selectedYear };
                localStorage.setItem('excel_attendance_workbook_v5_mkg', JSON.stringify(payload));
              } catch (e) {
                console.error("Local storage register employee backup failed", e);
              }

              if (isFirebaseConfigured()) {
                setIsSyncing(true);
                dbSaveEmployee(newEmployeeObj).then(() => {
                  const savePromises = Array.from({ length: 12 }, (_, m) => dbSaveAttendance(newEmployeeObj.id, m, initialData[m], targetYear));
                  return Promise.all(savePromises);
                }).then(() => {
                  showToast(`Registered ${newEmployeeObj.name} (${newEmployeeObj.id}) and synced to Cloud!`, "success");
                }).catch(err => {
                  console.error("Cloud registration failed", err);
                  showToast(`Registered ${newEmployeeObj.name} locally, but Cloud sync failed.`, "error");
                }).finally(() => {
                  setIsSyncing(false);
                });
              } else {
                showToast(`Registered ${newEmployeeObj.name} (${newEmployeeObj.id}) successfully!`, "success");
              }

              // Reset form
              setNewEmpName('');
              setNewEmpRole('');
              setNewEmpDept('Engineering Division');
              setNewEmpLocation('Kolkata, West Bengal');
              setNewEmpStartTime('09:00');
              setNewEmpEndTime('18:00');
              setNewEmpJoiningDate('2026-01-01');
            }} className="p-5 space-y-4 text-xs font-semibold text-slate-700">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Employee ID <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={newEmpId}
                    onChange={(e) => setNewEmpId(e.target.value)}
                    placeholder="EMP-2026-040"
                    required
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Full Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={newEmpName}
                    onChange={(e) => setNewEmpName(e.target.value)}
                    placeholder="e.g. Ananya Sen"
                    required
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Designation/Role <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={newEmpRole}
                    onChange={(e) => setNewEmpRole(e.target.value)}
                    placeholder="e.g. Senior HR Specialist"
                    required
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Department</label>
                  <select
                    value={newEmpDept}
                    onChange={(e) => setNewEmpDept(e.target.value)}
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden bg-white"
                  >
                    <option value="Engineering Division">Engineering Division</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Operations">Operations</option>
                    <option value="Product Management">Product Management</option>
                    <option value="Design Studio">Design Studio</option>
                    <option value="Finance">Finance</option>
                    <option value="Sales & Marketing">Sales & Marketing</option>
                    <option value="IT Support">IT Support</option>
                    <option value="Legal">Legal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Office Location</label>
                  <input
                    type="text"
                    value={newEmpLocation}
                    onChange={(e) => setNewEmpLocation(e.target.value)}
                    placeholder="e.g. Kolkata, West Bengal"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Joining Date <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    value={newEmpJoiningDate}
                    onChange={(e) => setNewEmpJoiningDate(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Shift Start Time</label>
                  <input
                    type="text"
                    value={newEmpStartTime}
                    onChange={(e) => setNewEmpStartTime(e.target.value)}
                    placeholder="09:00"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-mono focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Shift Closing Time</label>
                  <input
                    type="text"
                    value={newEmpEndTime}
                    onChange={(e) => setNewEmpEndTime(e.target.value)}
                    placeholder="18:00"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-mono focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2">
                <p className="text-[10px] text-slate-500 leading-normal font-medium">
                  <span className="font-bold text-[#1e40af]">Note:</span> Registering a new employee automatically generates high-fidelity pre-populated attendance sheets for all 12 months in 2026, so you can start viewing their live dashboard instantly.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#1e40af] hover:bg-[#2563eb] text-white px-4 py-1.5 rounded font-semibold transition shadow-xs cursor-pointer"
                >
                  Register Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Employee Custom Confirmation Modal */}
      {employeeToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden animate-scale-in">
            <div className="bg-rose-50 border-b border-rose-100 px-5 py-4 flex items-center space-x-3 text-rose-800">
              <Trash2 className="w-5 h-5 shrink-0 text-rose-600" />
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider">Confirm Delete Employee</h3>
                <p className="text-[10px] text-rose-500 font-bold tracking-wide">THIS ACTION IS PERMANENT</p>
              </div>
            </div>
            
            <div className="p-5 space-y-3.5 text-xs">
              <p className="text-slate-600 leading-relaxed font-semibold">
                Are you sure you want to permanently delete <strong className="text-slate-800 font-black">"{employeeToDelete.name}"</strong> (<span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-700 font-bold">{employeeToDelete.id}</span>)?
              </p>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-900 font-semibold space-y-1">
                <div className="flex items-center space-x-1.5 text-amber-950 font-black">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>WARNING: IRREVERSIBLE OPERATION</span>
                </div>
                <p className="text-[10px] text-amber-800 leading-normal">
                  Deletions remove all timesheets, monthly registers, and summary calculations for all 12 months. This action cannot be undone.
                </p>
              </div>
            </div>
            
            <div className="bg-slate-50 border-t border-slate-150 px-5 py-3.5 flex justify-end space-x-2.5">
              <button
                type="button"
                onClick={() => setEmployeeToDelete(null)}
                className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-100 transition duration-150 text-xs font-bold cursor-pointer"
              >
                Keep Employee
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteEmployee}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition duration-150 text-xs font-bold shadow-xs cursor-pointer active:scale-98"
              >
                Permanently Erase
              </button>
            </div>
          </div>
        </div>
      )}

      {showAdminPortal && (
        <div className="fixed inset-0 z-40 bg-slate-900 overflow-y-auto">
          <AdminEditPortal
            employees={employees}
            allMonthsData={allMonthsData}
            setAllMonthsData={setAllMonthsData}
            setEmployees={setEmployees}
            selectedYear={selectedYear || 2026}
            showToast={showToast}
            onClose={() => setShowAdminPortal(false)}
          />
        </div>
      )}

      {showGitHubSync && (
        <GitHubSyncModal
          isOpen={showGitHubSync}
          onClose={() => setShowGitHubSync(false)}
          getCurrentData={() => ({
            title: "MKG GROUPS HR ABHIU - 2026",
            exportDate: new Date().toISOString(),
            employees,
            activeEmployeeId,
            allMonthsData
          })}
          onImportData={(data) => {
            if (data.employees && data.activeEmployeeId && data.allMonthsData) {
              setEmployees(data.employees);
              setActiveEmployeeId(data.activeEmployeeId);
              setAllMonthsData(data.allMonthsData);
            }
          }}
          showToast={showToast}
        />
      )}

    </div>
      ) : (
        <SecurityAccessGateway 
          onVerified={() => {
            setIsAuthenticated(true);
            localStorage.setItem('mkg_authorized', 'true');
            showToast("Access Granted. Security authorization verified.", "success");
          }}
        />
      )}

      {/* Floating Animated Toast Notification */}
      {toast && (
        <div 
          className={`fixed bottom-14 right-6 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center space-x-2.5 transition-all duration-300 animate-slide-up ${
            toast.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : toast.type === 'error' 
                ? 'bg-rose-50 text-rose-800 border-rose-200' 
                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
          }`}
          id="toast-notification"
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
          ) : (
            <Info className="w-4.5 h-4.5 text-[#1e40af] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}
