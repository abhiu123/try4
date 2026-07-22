/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building, Users, Clock, Award, Calendar, Activity, 
  TrendingUp, AlertTriangle, CheckCircle, Search, 
  Plus, ArrowUpRight, UserCheck, Check, X, ShieldAlert,
  Briefcase, Coffee, FileText, Sliders, ChevronRight, MapPin, Trash2
} from 'lucide-react';
import { DayRecord, EmployeeInfo, AttendanceCode } from '../types';
import { recalculateDayStats } from '../utils/calendar';

interface PeopleStrongDashboardProps {
  employees: EmployeeInfo[];
  allMonthsData: { [employeeId: string]: { [key: number]: DayRecord[] } };
  setAllMonthsData: React.Dispatch<React.SetStateAction<{ [employeeId: string]: { [key: number]: DayRecord[] } }>>;
  setEmployees: React.Dispatch<React.SetStateAction<EmployeeInfo[]>>;
  activeEmployeeId: string;
  setActiveEmployeeId: (id: string) => void;
  onNavigateToMonth: (monthIndex: number) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onDeleteEmployee?: (id: string, e?: React.MouseEvent) => void;
}

// Preset list of pending approvals to make the features incredibly interactive out of the box
interface PendingApproval {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'CL' | 'SL' | 'EL' | 'WFH' | 'OD';
  dateString: string; // "2026-07-20"
  reason: string;
}

export interface ShiftTemplate {
  id: string;
  label: string;
  start: string;
  end: string;
  desc: string;
}

export const TWENTY_SHIFT_TEMPLATES: ShiftTemplate[] = [
  { id: 'standard', label: 'General Corporate Shift (09:00 - 18:00)', start: '09:00', end: '18:00', desc: 'Standard business office hours' },
  { id: 'morning_early', label: 'Early Morning Operations (06:00 - 15:00)', start: '06:00', end: '15:00', desc: 'Early manufacturing & production' },
  { id: 'morning_mid', label: 'Mid-Morning Corporate (08:00 - 17:00)', start: '08:00', end: '17:00', desc: 'Financial desk & trading hours' },
  { id: 'morning_late', label: 'Late Creative Shift (10:00 - 19:00)', start: '10:00', end: '19:00', desc: 'Agency, Design Studio & Engineering' },
  { id: 'afternoon_1', label: 'Afternoon Support (12:00 - 21:00)', start: '12:00', end: '21:00', desc: 'Customer success & helpdesk' },
  { id: 'afternoon_2', label: 'Mid-Day Swing Shift (13:00 - 22:00)', start: '13:00', end: '22:00', desc: 'Global markets crossover coverage' },
  { id: 'evening_1', label: 'Evening Shift A (14:00 - 23:00)', start: '14:00', end: '23:00', desc: 'APAC-EMEA crossover operations' },
  { id: 'evening_2', label: 'Evening Shift B (15:00 - 00:00)', start: '15:00', end: '00:00', desc: 'UK overlap operations' },
  { id: 'night_standard', label: 'US Support Coverage (22:00 - 07:00)', start: '22:00', end: '07:00', desc: 'US night shift coverage' },
  { id: 'night_early', label: 'Early Night Monitoring (20:00 - 05:00)', start: '20:00', end: '05:00', desc: 'Server monitoring & critical Ops' },
  { id: 'night_late', label: 'Midnight Graveyard (00:00 - 09:00)', start: '00:00', end: '09:00', desc: 'Midnight safety & IT maintenance' },
  { id: 'part_time_1', label: 'Morning Part-Time (09:00 - 13:00)', start: '09:00', end: '13:00', desc: 'PT Morning first session' },
  { id: 'part_time_2', label: 'Afternoon Part-Time (14:00 - 18:00)', start: '14:00', end: '18:00', desc: 'PT Afternoon second session' },
  { id: 'part_time_3', label: 'Night Part-Time (19:00 - 23:00)', start: '19:00', end: '23:00', desc: 'PT Night support session' },
  { id: 'emea_shift', label: 'EMEA Team Alignment (11:00 - 20:00)', start: '11:00', end: '20:00', desc: 'Europe/Middle East standard hours' },
  { id: 'us_east', label: 'US East Coast Overlap (17:30 - 02:30)', start: '17:30', end: '02:30', desc: 'New York overlap shift' },
  { id: 'us_west', label: 'US West Coast Overlap (20:30 - 05:30)', start: '20:30', end: '05:30', desc: 'California overlap shift' },
  { id: 'anz_shift', label: 'ANZ Team Alignment (05:00 - 14:00)', start: '05:00', end: '14:00', desc: 'Sydney/Auckland business alignment' },
  { id: 'split_1', label: 'Split Roster Hours (08:00 - 17:00 with Break)', start: '08:00', end: '17:00', desc: 'Two-session daily split desk' },
  { id: 'custom', label: 'Custom Personalized Shift', start: '09:00', end: '18:00', desc: 'Define custom timing parameters' }
];

export default function PeopleStrongDashboard({
  employees,
  allMonthsData,
  setAllMonthsData,
  setEmployees,
  activeEmployeeId,
  setActiveEmployeeId,
  onNavigateToMonth,
  showToast,
  onDeleteEmployee
}: PeopleStrongDashboardProps) {
  // Navigation tabs within the PeopleStrong master dashboard
  const [currentTab, setCurrentTab] = useState<'overview' | 'leaves' | 'shifts' | 'directory'>('overview');
  
  // Date configuration - PeopleStrong operates on real live days
  const [selectedDate, setSelectedDate] = useState<string>('2026-07-17'); // A standard Friday to show rich, non-weekend records
  
  // Search state for directory
  const [dirSearch, setDirSearch] = useState<string>('');
  const [dirDept, setDirDept] = useState<string>('All');

  // Leave Management states
  const [pendingRequests, setPendingRequests] = useState<PendingApproval[]>([
    { id: "REQ-001", employeeId: "EMP-2026-001", employeeName: "Ananya Sengupta", type: "CL", dateString: "2026-07-20", reason: "Family gathering in Kolkata" },
    { id: "REQ-002", employeeId: "EMP-2026-003", employeeName: "Priyanjali Dey", type: "SL", dateString: "2026-07-21", reason: "Medical checkup routine" },
    { id: "REQ-003", employeeId: "EMP-2026-015", employeeName: "Nilanjana Sarkar", type: "WFH", dateString: "2026-07-22", reason: "Broadband maintenance at home" },
    { id: "REQ-004", employeeId: "EMP-2026-024", employeeName: "Abhishek Chatterjee", type: "OD", dateString: "2026-07-20", reason: "Client site audit in Kolkata" }
  ]);

  // Apply Leave form states
  const [leaveEmpId, setLeaveEmpId] = useState<string>('EMP-2026-001');
  const [leaveType, setLeaveType] = useState<'CL' | 'SL' | 'EL' | 'WFH' | 'OD'>('CL');
  const [leaveDate, setLeaveDate] = useState<string>('2026-07-20');
  const [leaveReason, setLeaveReason] = useState<string>('');

  // Shift manager states
  const [shiftEmpId, setShiftEmpId] = useState<string>('EMP-2026-904');
  const [shiftPreset, setShiftPreset] = useState<string>('standard');
  const [shiftStartTime, setShiftStartTime] = useState<string>('09:00');
  const [shiftEndTime, setShiftEndTime] = useState<string>('18:00');

  // Biometric Terminal Simulation states
  const [punchEmpId, setPunchEmpId] = useState<string>('EMP-2026-904');
  const [punchTime, setPunchTime] = useState<string>('09:00');
  const [punchType, setPunchType] = useState<'in' | 'out'>('in');

  // KYC Portal state variables
  const [kycEmpId, setKycEmpId] = useState<string>('EMP-2026-904');
  const [kycJoiningDate, setKycJoiningDate] = useState<string>('');
  const [kycQualification, setKycQualification] = useState<string>('');
  const [kycAddress, setKycAddress] = useState<string>('');
  const [kycPan, setKycPan] = useState<string>('');
  const [kycAadhaar, setKycAadhaar] = useState<string>('');
  const [kycDependents, setKycDependents] = useState<string>('');
  const [kycPassport, setKycPassport] = useState<string>('');
  const [kycVoter, setKycVoter] = useState<string>('');
  const [kycBankAc, setKycBankAc] = useState<string>('');
  const [kycBankIfsc, setKycBankIfsc] = useState<string>('');
  const [kycSalary, setKycSalary] = useState<number>(25000);
  const [kycVerified, setKycVerified] = useState<boolean>(false);

  // Synchronize when active KYC employee changes or employees list is updated
  React.useEffect(() => {
    const emp = employees.find(e => e.id === kycEmpId);
    if (emp) {
      setKycJoiningDate(emp.joiningDate || '2024-03-01');
      setKycQualification(emp.qualification || 'Post-Graduate MBA');
      setKycAddress(emp.address || 'DLF Phase II, Kolkata, West Bengal - 700156');
      setKycPan(emp.panCard || 'BMKPG1490C');
      setKycAadhaar(emp.aadhaarCard || '5219 4038 9102');
      setKycDependents(emp.dependents || 'Sujata Banerjee (Spouse)');
      setKycPassport(emp.passportNo || 'Z8743129');
      setKycVoter(emp.voterId || 'WBS9184310');
      setKycBankAc(emp.bankAccountNo || '918029341052');
      setKycBankIfsc(emp.bankIfsc || 'ICIC0000102');
      setKycSalary(emp.baseSalary || 32000);
      setKycVerified(!!emp.kycVerified);
    }
  }, [kycEmpId, employees]);

  const handleSaveKyc = (e: React.FormEvent) => {
    e.preventDefault();
    const target = employees.find(emp => emp.id === kycEmpId);
    if (!target) return;

    const updatedEmp: EmployeeInfo = {
      ...target,
      joiningDate: kycJoiningDate,
      qualification: kycQualification,
      address: kycAddress,
      panCard: kycPan,
      aadhaarCard: kycAadhaar,
      dependents: kycDependents,
      passportNo: kycPassport,
      voterId: kycVoter,
      bankAccountNo: kycBankAc,
      bankIfsc: kycBankIfsc,
      baseSalary: kycSalary,
      kycVerified: kycVerified
    };

    setEmployees(prev => prev.map(emp => emp.id === kycEmpId ? updatedEmp : emp));
    showToast(`KYC Portal updated and synchronized for ${target.name}!`, "success");
  };

  // Compute stats across all 40 employees for the selected date string
  const dailyAttendanceStats = useMemo(() => {
    let presentCount = 0;
    let absentCount = 0;
    let leaveCount = 0;
    let wfhCount = 0;
    let odCount = 0;
    let lateCount = 0;
    let earlyLeaveCount = 0;

    const [year, monthStr, dayStr] = selectedDate.split('-');
    const monthIdx = parseInt(monthStr, 10) - 1;
    const dayNum = parseInt(dayStr, 10);

    employees.forEach(emp => {
      const months = allMonthsData[emp.id];
      if (months) {
        const days = months[monthIdx] || [];
        const record = days.find(d => d.dateNumber === dayNum);
        if (record) {
          const status = record.attendanceStatus;
          if (status === 'P') presentCount++;
          else if (status === 'A') absentCount++;
          else if (['CL', 'SL', 'EL'].includes(status)) leaveCount++;
          else if (status === 'WFH') wfhCount++;
          else if (status === 'OD') odCount++;
          
          if (record.isLate) lateCount++;
          if (record.isEarlyLeave) earlyLeaveCount++;
        }
      }
    });

    const activeHeadcount = employees.length;
    const workingHeadcount = presentCount + wfhCount + odCount;
    const dailyAttendanceRate = activeHeadcount > 0 
      ? Math.round((workingHeadcount / activeHeadcount) * 100) 
      : 100;

    const onTimeRate = workingHeadcount > 0 
      ? Math.round(((workingHeadcount - lateCount) / workingHeadcount) * 100) 
      : 100;

    return {
      present: presentCount,
      absent: absentCount,
      leave: leaveCount,
      wfh: wfhCount,
      od: odCount,
      late: lateCount,
      early: earlyLeaveCount,
      total: activeHeadcount,
      rate: dailyAttendanceRate,
      onTimeRate
    };
  }, [employees, allMonthsData, selectedDate]);

  // Group stats by Department for organizational analytics
  const departmentStats = useMemo(() => {
    const departments = [
      "Engineering Division", "Human Resources", "Operations", 
      "Product Management", "Design Studio", "Finance", 
      "Sales & Marketing", "IT Support", "Legal"
    ];

    return departments.map(dept => {
      const deptEmployees = employees.filter(e => e.department === dept);
      let totalDays = 0;
      let attendedDays = 0;
      let totalHours = 0;

      deptEmployees.forEach(emp => {
        const months = allMonthsData[emp.id];
        if (months) {
          for (let m = 0; m < 12; m++) {
            const days = months[m] || [];
            days.forEach(d => {
              if (!d.isSunday && !d.isHoliday) {
                totalDays++;
                if (['P', 'WFH', 'OD'].includes(d.attendanceStatus)) {
                  attendedDays++;
                  totalHours += d.workingHours;
                } else if (d.attendanceStatus === 'HD') {
                  attendedDays += 0.5;
                  totalHours += d.workingHours;
                }
              }
            });
          }
        }
      });

      const rate = totalDays > 0 ? Math.round((attendedDays / totalDays) * 1000) / 10 : 94.5;
      return {
        name: dept,
        headcount: deptEmployees.length,
        attendanceRate: rate,
        hours: Math.round(totalHours)
      };
    });
  }, [employees, allMonthsData]);

  // Handle leave approval action
  const handleApproveLeave = (req: PendingApproval) => {
    const [year, monthStr, dayStr] = req.dateString.split('-');
    const mIdx = parseInt(monthStr, 10) - 1;
    const dNum = parseInt(dayStr, 10);

    setAllMonthsData(prev => {
      const empData = { ...prev[req.employeeId] };
      if (empData && empData[mIdx]) {
        empData[mIdx] = empData[mIdx].map(day => {
          if (day.dateNumber === dNum) {
            return {
              ...day,
              attendanceStatus: req.type,
              inTime: "00:00",
              outTime: "00:00",
              workingHours: 0,
              overtime: 0,
              isLate: false,
              isEarlyLeave: false,
              remarks: `Approved Leave: ${req.reason}`
            };
          }
          return day;
        });
      }
      return {
        ...prev,
        [req.employeeId]: empData
      };
    });

    setPendingRequests(prev => prev.filter(r => r.id !== req.id));
    showToast(`Approved ${req.type} for ${req.employeeName} on ${req.dateString}`, "success");
  };

  const handleRejectLeave = (req: PendingApproval) => {
    setPendingRequests(prev => prev.filter(r => r.id !== req.id));
    showToast(`Rejected leave request for ${req.employeeName}`, "info");
  };

  // Submit dynamic leave request
  const handleApplyLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === leaveEmpId);
    if (!emp) return;

    const [year, monthStr, dayStr] = leaveDate.split('-');
    const mIdx = parseInt(monthStr, 10) - 1;
    const dNum = parseInt(dayStr, 10);

    if (isNaN(mIdx) || isNaN(dNum) || mIdx < 0 || mIdx > 11 || dNum < 1 || dNum > 31) {
      showToast("Invalid date selected.", "error");
      return;
    }

    // Direct registration (Approved instantly for quick admin demonstration)
    setAllMonthsData(prev => {
      const empData = { ...prev[leaveEmpId] };
      if (empData && empData[mIdx]) {
        empData[mIdx] = empData[mIdx].map(day => {
          if (day.dateNumber === dNum) {
            return {
              ...day,
              attendanceStatus: leaveType,
              inTime: "00:00",
              outTime: "00:00",
              workingHours: 0,
              overtime: 0,
              isLate: false,
              isEarlyLeave: false,
              remarks: `Admin Registered Leave: ${leaveReason || 'Authorized'}`
            };
          }
          return day;
        });
      }
      return {
        ...prev,
        [leaveEmpId]: empData
      };
    });

    showToast(`Leave status [${leaveType}] written directly into ${emp.name}'s attendance sheets!`, "success");
    setLeaveReason('');
  };

  // Assign shift configurations
  const handleApplyShift = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmp = employees.find(emp => emp.id === shiftEmpId);
    if (!targetEmp) return;

    let start = shiftStartTime;
    let end = shiftEndTime;
    let label = "Custom Shift";

    const selectedTemplate = TWENTY_SHIFT_TEMPLATES.find(t => t.id === shiftPreset);
    if (selectedTemplate) {
      if (selectedTemplate.id !== 'custom') {
        start = selectedTemplate.start;
        end = selectedTemplate.end;
        label = selectedTemplate.label.split(' (')[0];
      } else {
        label = "Custom Shift";
      }
    }

    const updatedEmp: EmployeeInfo = {
      ...targetEmp,
      officeStartTime: start,
      officeClosingTime: end,
      role: targetEmp.role // keeps other parameters
    };

    // Update profile
    setEmployees(prev => prev.map(e => e.id === shiftEmpId ? updatedEmp : e));

    // Recalculate working hours across all days in all months with new shift timings
    setAllMonthsData(prev => {
      const updatedMonths = { ...prev[shiftEmpId] };
      Object.keys(updatedMonths).forEach(key => {
        const mIdx = Number(key);
        const days = updatedMonths[mIdx] || [];
        updatedMonths[mIdx] = days.map(d => recalculateDayStats(d, updatedEmp));
      });
      return {
        ...prev,
        [shiftEmpId]: updatedMonths
      };
    });

    showToast(`Assigned ${label} (${start} - ${end}) to ${targetEmp.name}. Full calendar recalculated!`, "success");
  };

  // Execute Web Biometric Punch Clock-in/out Simulator
  const handleBiometricPunch = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === punchEmpId);
    if (!emp) return;

    const [year, monthStr, dayStr] = selectedDate.split('-');
    const mIdx = parseInt(monthStr, 10) - 1;
    const dNum = parseInt(dayStr, 10);

    setAllMonthsData(prev => {
      const empData = { ...prev[punchEmpId] };
      if (empData && empData[mIdx]) {
        empData[mIdx] = empData[mIdx].map(day => {
          if (day.dateNumber === dNum) {
            const updatedDay = {
              ...day,
              attendanceStatus: 'P' as AttendanceCode,
              inTime: punchType === 'in' ? punchTime : day.inTime || "09:00",
              outTime: punchType === 'out' ? punchTime : day.outTime || "18:00",
              remarks: `Web Clock-Punch (${punchType === 'in' ? 'Check-in' : 'Check-out'})`
            };
            return recalculateDayStats(updatedDay, emp);
          }
          return day;
        });
      }
      return {
        ...prev,
        [punchEmpId]: empData
      };
    });

    showToast(`Successfully registered web biometric punch for ${emp.name} on ${selectedDate} at ${punchTime}!`, "success");
  };

  // List of active directory employees filtered
  const filteredDir = employees.filter(emp => {
    const matchSearch = emp.name.toLowerCase().includes(dirSearch.toLowerCase()) || 
                        emp.id.toLowerCase().includes(dirSearch.toLowerCase()) ||
                        emp.role.toLowerCase().includes(dirSearch.toLowerCase());
    const matchDept = dirDept === 'All' || emp.department === dirDept;
    return matchSearch && matchDept;
  });

  return (
    <div className="bg-slate-50/50 min-h-screen" id="peoplestrong-master-portal">
      
      {/* Brand Header Banner */}
      <div className="bg-gradient-to-r from-[#1e40af] to-[#2563eb] text-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-white/10 p-1.5 rounded-lg border border-white/15">
              <Building className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-sm tracking-widest uppercase">MKG Groups™ Core HR</span>
          </div>
          <h1 className="text-xl font-black tracking-tight mt-1">Enterprise HR & Attendance Unified Hub</h1>
          <p className="text-white/80 text-xs mt-1">
            Real-time multi-employee compliance rosters, automated shift planner, biometric punch simulator, and leave approval workflows.
          </p>
        </div>

        {/* Selected Date Navigation Widget */}
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 flex items-center space-x-3 text-xs w-full md:w-auto">
          <Calendar className="w-4 h-4 text-white/80 shrink-0" />
          <div className="flex-1">
            <span className="block text-[10px] text-white/60 font-bold uppercase">Roster Inspection Date</span>
            <input 
              type="date"
              value={selectedDate}
              min="2026-01-01"
              max="2026-12-31"
              onChange={(e) => {
                setSelectedDate(e.target.value);
                showToast(`Switched daily inspection roster to ${e.target.value}`, "info");
              }}
              className="bg-transparent text-white font-bold text-xs focus:outline-hidden border-0 p-0 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Modern Horizontal Navigation Tabs */}
      <div className="bg-white border-b border-slate-200 px-6 py-2 flex space-x-1 overflow-x-auto shrink-0 select-none">
        {[
          { id: 'overview', label: '📊 Dashboard Overview', icon: Activity },
          { id: 'leaves', label: '📅 Leaves & Approvals', icon: Coffee },
          { id: 'shifts', label: '⚙️ Shifts & Rosters', icon: Sliders },
          { id: 'directory', label: '👥 Employee Directory', icon: Users }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                isActive 
                  ? 'bg-blue-50 text-[#1e40af]' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.id === 'leaves' && pendingRequests.length > 0 && (
                <span className="bg-amber-500 text-white font-bold font-mono text-[9px] px-1.5 py-0.5 rounded-full">
                  {pendingRequests.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content */}
      <div className="p-6">
        
        {/* TAB 1: OVERVIEW */}
        {currentTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Real-time Dynamic Counters */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Headcount</span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-black text-slate-800 mt-1">{dailyAttendanceStats.total}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Active profiles listed</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Present Today</span>
                  <UserCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-black text-slate-800 mt-1">
                  {dailyAttendanceStats.present + dailyAttendanceStats.wfh + dailyAttendanceStats.od}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {dailyAttendanceStats.present} P • {dailyAttendanceStats.wfh} WFH • {dailyAttendanceStats.od} OD
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Absent Today</span>
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                </div>
                <div className="text-2xl font-black text-rose-600 mt-1">{dailyAttendanceStats.absent}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Awaiting justification</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Today's Attendance</span>
                  <TrendingUp className="w-4 h-4 text-[#1e40af]" />
                </div>
                <div className="text-2xl font-black text-[#1e40af] mt-1">{dailyAttendanceStats.rate}%</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Avg: 93.8% annually</div>
              </div>

              <div className="bg-white border border-[#bfdbfe] bg-blue-50/20 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#1e40af] font-extrabold uppercase tracking-wider">Shift On-Time Rate</span>
                  <Clock className="w-4 h-4 text-[#1e40af]" />
                </div>
                <div className="text-2xl font-black text-slate-800 mt-1">{dailyAttendanceStats.onTimeRate}%</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{dailyAttendanceStats.late} late check-ins</div>
              </div>
            </div>

            {/* Split Grid for Simulator Terminal & Live Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Biometric Web Punch Terminal Simulation */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                    <Clock className="w-4 h-4 text-[#1e40af]" />
                    <h2 className="text-sm font-bold text-slate-800">Biometric Web Punch Simulator</h2>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                    Instantly simulate physical biometric card punches or web logins. This writes directly to the selected date in their attendance sheets.
                  </p>

                  <form onSubmit={handleBiometricPunch} className="space-y-4 mt-4 text-xs font-semibold text-slate-600">
                    <div>
                      <label className="block mb-1 text-slate-500">Select Employee</label>
                      <select
                        value={punchEmpId}
                        onChange={(e) => setPunchEmpId(e.target.value)}
                        className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-medium"
                      >
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1 text-slate-500">Punch Type</label>
                        <select
                          value={punchType}
                          onChange={(e) => setPunchType(e.target.value as any)}
                          className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-medium"
                        >
                          <option value="in">Clock-In (In-Time)</option>
                          <option value="out">Clock-Out (Out-Time)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1 text-slate-500">Punch Time (HH:MM)</label>
                        <input
                          type="text"
                          value={punchTime}
                          onChange={(e) => setPunchTime(e.target.value)}
                          placeholder="09:00"
                          className="w-full border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/60 flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-[9px] text-slate-400 leading-normal">
                        Note: Punches placed after grace periods (Shift start + 15m) are logged as <span className="text-amber-600 font-bold">Late</span>. Early out triggers <span className="text-rose-500 font-bold">Early Leave</span> compliance alerts.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white py-2 rounded font-semibold text-xs transition cursor-pointer"
                    >
                      Trigger Biometric Card Punch
                    </button>
                  </form>
                </div>
              </div>

              {/* Live Attendance Activity Feed (Selected Date) */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs lg:col-span-2 flex flex-col h-[385px]">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-[#1e40af]" />
                    <h2 className="text-sm font-bold text-slate-800">
                      Live Attendance Roster Feed — {new Date(selectedDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">Real-time status tracking</span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 mt-2 pr-1">
                  {employees.map(emp => {
                    const [year, monthStr, dayStr] = selectedDate.split('-');
                    const mIdx = parseInt(monthStr, 10) - 1;
                    const dNum = parseInt(dayStr, 10);
                    const days = allMonthsData[emp.id]?.[mIdx] || [];
                    const dRec = days.find(d => d.dateNumber === dNum);

                    if (!dRec) return null;

                    let badgeColor = "bg-rose-50 text-rose-700 border-rose-100";
                    if (dRec.attendanceStatus === 'P') badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                    else if (dRec.attendanceStatus === 'WFH') badgeColor = "bg-blue-50 text-[#1e40af] border-blue-100";
                    else if (dRec.attendanceStatus === 'OD') badgeColor = "bg-indigo-50 text-indigo-700 border-indigo-100";
                    else if (['CL', 'SL', 'EL'].includes(dRec.attendanceStatus)) badgeColor = "bg-amber-50 text-amber-700 border-amber-100";
                    else if (dRec.attendanceStatus === 'WO') badgeColor = "bg-slate-100 text-slate-500 border-slate-200";
                    else if (dRec.attendanceStatus === 'H') badgeColor = "bg-purple-50 text-purple-700 border-purple-100";

                    return (
                      <div key={emp.id} className="py-2.5 flex items-center justify-between text-xs font-semibold hover:bg-slate-50/50 px-2 rounded transition">
                        <div className="flex items-center space-x-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <div>
                            <span className="text-slate-700 font-bold block">{emp.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium font-mono">{emp.id} • {emp.role} ({emp.department})</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-right font-mono text-[10px] text-slate-500">
                            {['P', 'WFH', 'OD', 'HD'].includes(dRec.attendanceStatus) ? (
                              <span>{dRec.inTime} - {dRec.outTime} <span className="text-slate-300">|</span> {dRec.workingHours} hrs</span>
                            ) : (
                              <span>Non-working</span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            {dRec.isLate && (
                              <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 rounded font-black">LATE</span>
                            )}
                            {dRec.isEarlyLeave && (
                              <span className="bg-rose-100 text-rose-800 text-[9px] px-1.5 rounded font-black">EARLY OUT</span>
                            )}
                            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badgeColor}`}>
                              {dRec.attendanceStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Department Roster KPI Standings */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
              <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                <Building className="w-4 h-4 text-[#1e40af]" />
                <h2 className="text-sm font-bold text-slate-800">Departmental Compliance & Roster Standings</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* SVG Chart: Attendance Rate by Department */}
                <div className="md:col-span-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100 h-[280px] flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">Monthly Average Attendance Rate %</span>
                  <div className="relative w-full h-48 mt-2">
                    <svg className="w-full h-full" viewBox="0 0 500 180" preserveAspectRatio="none">
                      {/* Grid lines */}
                      {[0, 25, 50, 75, 100].map((val) => {
                        const y = 150 - (val * 1.3);
                        return (
                          <g key={val}>
                            <line x1="120" y1={y} x2="480" y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                            <text x="110" y={y + 3} textAnchor="end" fill="#94a3b8" className="text-[9px] font-mono">{val}%</text>
                          </g>
                        );
                      })}

                      {/* Bar groups */}
                      {departmentStats.map((dept, idx) => {
                        const y = idx * 18 + 10;
                        const barWidth = Math.max(10, (dept.attendanceRate / 100) * 320);
                        return (
                          <g key={dept.name}>
                            {/* Department Name */}
                            <text x="10" y={y + 11} fill="#475569" className="text-[9px] font-bold">
                              {dept.name.substring(0, 18)}..
                            </text>
                            
                            {/* Bar background */}
                            <rect x="120" y={y + 4} width="320" height="8" rx="2" fill="#f1f5f9" />
                            
                            {/* Dynamic Bar */}
                            <rect 
                              x="120" 
                              y={y + 4} 
                              width={barWidth} 
                              height="8" 
                              rx="2" 
                              fill={dept.attendanceRate >= 95 ? "#1e40af" : "#f59e0b"} 
                            />

                            {/* Percentage value */}
                            <text x={125 + barWidth} y={y + 11} fill="#1e293b" className="text-[9px] font-black font-mono">
                              {dept.attendanceRate}%
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Grid list showing details */}
                <div className="space-y-3 overflow-y-auto max-h-[280px] pr-2">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Staff Allocation Breakdown</span>
                  {departmentStats.map(dept => (
                    <div key={dept.name} className="flex items-center justify-between text-xs font-semibold p-2.5 rounded-lg border border-slate-100 bg-white shadow-3xs">
                      <div>
                        <span className="text-slate-700 block truncate max-w-[140px]">{dept.name}</span>
                        <span className="text-[9px] text-slate-400 block font-medium font-mono">{dept.headcount} employees registered</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-800 block font-bold font-mono">{dept.hours}h</span>
                        <span className="text-[9px] text-[#1e40af] block font-black font-mono">{dept.attendanceRate}% compliance</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </div>

          </div>
        )}

        {/* TAB 2: LEAVES & APPROVALS */}
        {currentTab === 'leaves' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Quick Leave Admin Panel */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs h-max">
              <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                <Coffee className="w-4 h-4 text-[#1e40af]" />
                <h2 className="text-sm font-bold text-slate-800 font-sans">Apply / Assign Employee Leave</h2>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal mb-4 font-medium">
                Directly registers an approved leave code (CL, SL, EL, WFH, OD) into an employee's worksheet, skipping the approvals pipeline.
              </p>

              <form onSubmit={handleApplyLeaveSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
                <div>
                  <label className="block text-slate-500 mb-1">Select Employee</label>
                  <select
                    value={leaveEmpId}
                    onChange={(e) => setLeaveEmpId(e.target.value)}
                    className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-medium"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">Leave Type</label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as any)}
                      className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-medium"
                    >
                      <option value="CL">Casual Leave (CL)</option>
                      <option value="SL">Sick Leave (SL)</option>
                      <option value="EL">Earned Leave (EL)</option>
                      <option value="WFH">Work From Home (WFH)</option>
                      <option value="OD">On Duty (OD)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Target Date</label>
                    <input
                      type="date"
                      value={leaveDate}
                      min="2026-01-01"
                      max="2026-12-31"
                      onChange={(e) => setLeaveDate(e.target.value)}
                      className="w-full border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">Approval Reason/Remarks</label>
                  <textarea
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Provide specific medical or personal reason..."
                    className="w-full border border-slate-200 rounded p-1.5 text-slate-700 font-medium h-20 focus:outline-hidden focus:ring-1 focus:ring-[#1e40af]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white py-2 rounded font-semibold text-xs transition cursor-pointer"
                >
                  Write Direct Leave Code
                </button>
              </form>
            </div>

            {/* Approvals Pipeline Inbox Queue */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-slate-800">Pending Leave & Regularization Approvals Queue</h2>
                </div>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full font-mono">
                  {pendingRequests.length} pending
                </span>
              </div>

              {pendingRequests.length === 0 ? (
                <div className="text-center py-16 text-slate-400 flex flex-col items-center justify-center space-y-2">
                  <CheckCircle className="w-10 h-10 text-slate-200" />
                  <span className="text-xs font-semibold">Perfect! No pending approval items remaining in the HR pipeline.</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map(req => {
                    let typeBadge = "bg-rose-50 text-rose-700 border-rose-100";
                    if (req.type === 'WFH') typeBadge = "bg-blue-50 text-blue-700 border-blue-100";
                    else if (req.type === 'OD') typeBadge = "bg-indigo-50 text-indigo-700 border-indigo-100";
                    else if (req.type === 'CL') typeBadge = "bg-amber-50 text-amber-700 border-amber-100";

                    return (
                      <div key={req.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50/40 hover:bg-slate-50 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-semibold">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-slate-800 font-bold block">{req.employeeName}</span>
                            <span className="text-[10px] text-slate-400 font-mono font-bold">({req.employeeId})</span>
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-black ${typeBadge}`}>{req.type}</span>
                          </div>
                          <div className="text-slate-600 font-medium mt-1">
                            Requested for: <span className="font-bold text-[#1e40af] font-mono">{req.dateString}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-medium italic mt-1 bg-white p-2 rounded border border-slate-100/60 leading-normal">
                            "{req.reason}"
                          </p>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0 self-end md:self-auto">
                          <button
                            onClick={() => handleRejectLeave(req)}
                            className="bg-white border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-100 p-1.5 rounded-lg transition cursor-pointer"
                            title="Reject Request"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleApproveLeave(req)}
                            className="bg-[#1e40af] hover:bg-[#2563eb] text-white p-1.5 rounded-lg transition flex items-center space-x-1 cursor-pointer"
                            title="Approve Request"
                          >
                            <Check className="w-4 h-4" />
                            <span className="text-[10px] font-bold px-1">Approve</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: SHIFT ROSTERS & TIMINGS */}
        {currentTab === 'shifts' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Shift Configurator Panel */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs h-max">
              <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                <Sliders className="w-4 h-4 text-[#1e40af]" />
                <h2 className="text-sm font-bold text-slate-800">Assign Work Shifts</h2>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal mb-4 font-medium">
                Select from 20 different shift times or specify custom start and end times below. Recalculates full attendance records.
              </p>

              <form onSubmit={handleApplyShift} className="space-y-4 text-xs font-semibold text-slate-700">
                <div>
                  <label className="block text-slate-500 mb-1">Select Employee</label>
                  <select
                    value={shiftEmpId}
                    onChange={(e) => {
                      const empId = e.target.value;
                      setShiftEmpId(empId);
                      const emp = employees.find(x => x.id === empId);
                      if (emp) {
                        const match = TWENTY_SHIFT_TEMPLATES.find(
                          t => t.start === emp.officeStartTime && t.end === emp.officeClosingTime
                        );
                        if (match) {
                          setShiftPreset(match.id);
                          setShiftStartTime(match.start);
                          setShiftEndTime(match.end);
                        } else {
                          setShiftPreset('custom');
                          setShiftStartTime(emp.officeStartTime);
                          setShiftEndTime(emp.officeClosingTime);
                        }
                      }
                    }}
                    className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-medium"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.id}) — {emp.officeStartTime}-{emp.officeClosingTime}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">Select Shift Template (20 Options)</label>
                  <select
                    value={shiftPreset}
                    onChange={(e) => {
                      const val = e.target.value;
                      setShiftPreset(val);
                      const selected = TWENTY_SHIFT_TEMPLATES.find(t => t.id === val);
                      if (selected && selected.id !== 'custom') {
                        setShiftStartTime(selected.start);
                        setShiftEndTime(selected.end);
                      }
                    }}
                    className="w-full border border-slate-200 rounded p-1.5 bg-white text-slate-700 font-bold"
                  >
                    {TWENTY_SHIFT_TEMPLATES.map(preset => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>

                  {/* Template Meta Card */}
                  {(() => {
                    const selected = TWENTY_SHIFT_TEMPLATES.find(t => t.id === shiftPreset);
                    if (!selected) return null;
                    return (
                      <div className="bg-blue-50/40 border border-blue-100/60 p-2.5 rounded-lg mt-2 space-y-1">
                        <span className="block text-[9px] text-[#1e40af] font-black uppercase tracking-wider">Shift Meta</span>
                        <span className="block text-slate-600 font-bold text-[11px] leading-tight">{selected.desc}</span>
                        <span className="block text-slate-400 font-medium text-[9px] font-mono">Designated Hours: {selected.start} - {selected.end}</span>
                      </div>
                    );
                  })()}
                </div>

                {/* Custom Time Selection inputs */}
                <div className="border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="block text-slate-500 text-[11px]">Specify Custom Timing</span>
                    {shiftPreset !== 'custom' && (
                      <button
                        type="button"
                        onClick={() => setShiftPreset('custom')}
                        className="text-[#1e40af] hover:underline text-[10px] font-bold"
                      >
                        Customize Timings
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Shift Start (HH:MM)</label>
                      <input
                        type="text"
                        value={shiftStartTime}
                        onChange={(e) => {
                          setShiftStartTime(e.target.value);
                          setShiftPreset('custom');
                        }}
                        placeholder="09:00"
                        className="w-full border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Shift End (HH:MM)</label>
                      <input
                        type="text"
                        value={shiftEndTime}
                        onChange={(e) => {
                          setShiftEndTime(e.target.value);
                          setShiftPreset('custom');
                        }}
                        placeholder="18:00"
                        className="w-full border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white py-2 rounded font-semibold text-xs transition cursor-pointer"
                >
                  Apply Roster Timing changes
                </button>
              </form>
            </div>

            {/* Live Rosters table */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-4 h-4 text-[#1e40af]" />
                  <h2 className="text-sm font-bold text-slate-800 font-sans">Active Enterprise Shift Roster</h2>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded font-black font-mono">40 Profiles Registered</span>
              </div>

              <div className="overflow-x-auto max-h-[480px] scrollbar-thin">
                <table className="w-full text-left text-xs font-semibold text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 uppercase font-extrabold text-[9px] text-slate-400">
                    <tr>
                      <th className="p-3">Employee</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Active Shift Type</th>
                      <th className="p-3">Compliance Limit</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employees.map(emp => {
                      const match = TWENTY_SHIFT_TEMPLATES.find(
                        t => t.start === emp.officeStartTime && t.end === emp.officeClosingTime
                      );
                      
                      let shiftTag = match ? match.label.split(' (')[0] : "Custom Shift";
                      let tagColor = "bg-slate-50 text-slate-700 border-slate-200";

                      if (emp.officeStartTime === "06:00") {
                        tagColor = "bg-blue-50 text-blue-700 border-blue-100";
                      } else if (emp.officeStartTime === "22:00" || emp.officeStartTime === "20:00") {
                        tagColor = "bg-purple-50 text-purple-700 border-purple-100";
                      } else if (emp.officeClosingTime === "13:00") {
                        tagColor = "bg-amber-50 text-amber-700 border-amber-100";
                      } else if (emp.officeStartTime === "09:00" && emp.officeClosingTime === "18:00") {
                        tagColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                      } else {
                        tagColor = "bg-indigo-50 text-indigo-700 border-indigo-100";
                      }

                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/50">
                          <td className="p-3">
                            <span className="text-slate-800 font-bold block">{emp.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono font-medium">{emp.id}</span>
                          </td>
                          <td className="p-3 font-mono text-[10px] text-slate-500">{emp.department}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold ${tagColor} mr-2 block sm:inline-block mb-1 sm:mb-0`}>
                              {shiftTag}
                            </span>
                            <span className="font-mono text-[10px] text-slate-700 font-bold">{emp.officeStartTime} - {emp.officeClosingTime}</span>
                          </td>
                          <td className="p-3 text-slate-400 font-mono text-[10px]">
                            Late threshold: +15 mins ({emp.officeStartTime})
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => {
                                setShiftEmpId(emp.id);
                                if (match) {
                                  setShiftPreset(match.id);
                                  setShiftStartTime(match.start);
                                  setShiftEndTime(match.end);
                                } else {
                                  setShiftPreset('custom');
                                  setShiftStartTime(emp.officeStartTime);
                                  setShiftEndTime(emp.officeClosingTime);
                                }
                                showToast(`Selected ${emp.name} for shift tuning`, "info");
                              }}
                              className="text-[#1e40af] hover:text-blue-700 font-bold hover:underline cursor-pointer"
                            >
                              Configure
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: EMPLOYEE DIRECTORY */}
        {currentTab === 'directory' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fade-in text-xs font-semibold">
            
            {/* Left Column: Corporate Registry */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4 xl:col-span-7">
              {/* Filter control bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-[#1e40af]" />
                  <h2 className="text-sm font-bold text-slate-800">Unified Corporate Registry ({employees.length})</h2>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-48">
                    <Search className="absolute left-2.5 top-2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search member..."
                      value={dirSearch}
                      onChange={(e) => setDirSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden"
                    />
                  </div>

                  <select
                    value={dirDept}
                    onChange={(e) => setDirDept(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden cursor-pointer"
                  >
                    <option value="All">All Departments</option>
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

              {/* List Table */}
              <div className="overflow-x-auto max-h-[500px] scrollbar-thin">
                <table className="w-full text-left text-xs font-semibold text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 uppercase font-extrabold text-[9px] text-slate-400 sticky top-0 z-10">
                    <tr>
                      <th className="p-3">Employee</th>
                      <th className="p-3">KYC Proofs</th>
                      <th className="p-3">Role</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDir.map(emp => {
                      const initials = emp.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
                      const isSelected = emp.id === kycEmpId;
                      const isKycVerified = !!emp.kycVerified;
                      
                      return (
                        <tr 
                          key={emp.id} 
                          onClick={() => setKycEmpId(emp.id)}
                          className={`cursor-pointer transition duration-150 ${
                            isSelected 
                              ? 'bg-blue-50/55 hover:bg-blue-50/70 border-l-2 border-l-[#1e40af]' 
                              : 'hover:bg-slate-50/50'
                          }`}
                        >
                          <td className="p-3">
                            <div className="flex items-center space-x-2.5">
                              <div className="w-7 h-7 rounded-full bg-[#1e40af] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                                {initials}
                              </div>
                              <div>
                                <span className="text-slate-800 font-bold block leading-tight">{emp.name}</span>
                                <span className="text-[9px] text-slate-400 font-mono font-medium">{emp.id} • {emp.department.split(' ')[0]}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            {isKycVerified ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                <Check className="w-2.5 h-2.5 mr-0.5 stroke-[3px]" /> VERIFIED
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[9px] font-black bg-amber-50 text-amber-700 border border-amber-200/60">
                                <Clock className="w-2.5 h-2.5 mr-0.5" /> PENDING
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-500 font-medium text-[11px] max-w-[120px] truncate">{emp.role}</td>
                          <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                setKycEmpId(emp.id);
                                showToast(`KYC Portal loaded for ${emp.name}`, "info");
                              }}
                              className="text-[#1e40af] hover:text-blue-800 hover:underline font-bold text-[10px] cursor-pointer mr-2.5"
                            >
                              Open KYC
                            </button>
                            <button
                              onClick={() => {
                                setActiveEmployeeId(emp.id);
                                onNavigateToMonth(0); // Switches sheets to Jan
                                showToast(`Loaded ${emp.name}'s January 2026 worksheet!`, "success");
                              }}
                              className="bg-slate-100 hover:bg-[#1e40af] hover:text-white text-slate-600 px-2 py-1 rounded font-bold text-[9px] transition cursor-pointer mr-2"
                              title="Worksheet"
                            >
                              Ledger
                            </button>
                            {onDeleteEmployee && (
                              <button
                                onClick={(e) => onDeleteEmployee(emp.id, e)}
                                className="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white px-2 py-1 rounded font-bold text-[9px] transition cursor-pointer inline-flex items-center space-x-0.5"
                                title={`Delete ${emp.name}`}
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span className="hidden sm:inline">Delete</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: KYC Portal & Document Vault Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs xl:col-span-5 flex flex-col justify-between">
              {(() => {
                const targetKycEmp = employees.find(e => e.id === kycEmpId) || employees[0];
                if (!targetKycEmp) {
                  return (
                    <div className="text-center p-8 text-slate-400 text-xs font-semibold">
                      Please select an employee to view KYC documents
                    </div>
                  );
                }

                return (
                  <form onSubmit={handleSaveKyc} className="space-y-4">
                    {/* Header */}
                    <div className="border-b border-slate-100 pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black font-mono">KYC PORTAL</span>
                            {kycVerified ? (
                              <span className="text-[9px] text-emerald-600 font-bold flex items-center bg-emerald-50 border border-emerald-100 px-1.5 rounded-xs">
                                <CheckCircle className="w-3 h-3 mr-1" /> Approved
                              </span>
                            ) : (
                              <span className="text-[9px] text-amber-600 font-bold flex items-center bg-amber-50 border border-amber-100 px-1.5 rounded-xs">
                                <AlertTriangle className="w-3 h-3 mr-1 animate-pulse" /> Pending Review
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-black text-slate-800 mt-1">{targetKycEmp.name}</h3>
                          <p className="text-[10px] text-slate-400 font-medium">{targetKycEmp.role} ({targetKycEmp.id})</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setKycVerified(!kycVerified);
                            showToast(
                              !kycVerified 
                                ? `Marked ${targetKycEmp.name} as verified. Click Save to persist!` 
                                : `Revoked verification status for ${targetKycEmp.name}.`, 
                              "info"
                            );
                          }}
                          className={`px-2 py-1 rounded text-[10px] font-black tracking-tight border transition cursor-pointer ${
                            kycVerified 
                              ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100/60' 
                              : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/60'
                          }`}
                        >
                          {kycVerified ? 'Revoke Proof' : '✓ Quick Verify'}
                        </button>
                      </div>
                    </div>

                    {/* Interactive document upload status / alert */}
                    <div className={`p-2.5 rounded-lg border flex items-start space-x-2.5 text-[10px] leading-relaxed font-semibold ${
                      kycVerified 
                        ? 'bg-emerald-50/30 border-emerald-100/70 text-emerald-800' 
                        : 'bg-slate-50 border-slate-200/60 text-slate-500'
                    }`}>
                      <FileText className={`w-4 h-4 shrink-0 mt-0.5 ${kycVerified ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <div>
                        <span className="block font-bold text-slate-700">Document Verification Ledger</span>
                        <p className="font-medium text-slate-400 text-[9px] mt-0.5 leading-normal">
                          {kycVerified 
                            ? 'All critical regulatory files (PAN, Aadhaar, bank records) are checked, verified, and locked in the enterprise database.'
                            : 'Documents require official review. Verify the Aadhaar/PAN layouts and bank IFSC below, then click Save.'
                          }
                        </p>
                      </div>
                    </div>

                    {/* Scrollable container of inputs */}
                    <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin text-xs font-semibold text-slate-600">
                      
                      {/* Identity Proofs Group */}
                      <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 space-y-3">
                        <span className="block text-[9px] text-[#1e40af] font-black uppercase tracking-wider">National Identity Proofs</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Aadhaar Card (12-Digit)</label>
                            <input
                              type="text"
                              value={kycAadhaar}
                              onChange={(e) => setKycAadhaar(e.target.value)}
                              placeholder="e.g. 5219 4038 9102"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">PAN Card (Alphanumeric)</label>
                            <input
                              type="text"
                              value={kycPan}
                              onChange={(e) => setKycPan(e.target.value.toUpperCase())}
                              placeholder="e.g. BMKPG1490C"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500 uppercase"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Passport No (Optional)</label>
                            <input
                              type="text"
                              value={kycPassport}
                              onChange={(e) => setKycPassport(e.target.value.toUpperCase())}
                              placeholder="Z1234567"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500 uppercase"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Voter ID (Optional)</label>
                            <input
                              type="text"
                              value={kycVoter}
                              onChange={(e) => setKycVoter(e.target.value.toUpperCase())}
                              placeholder="WBS9184310"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500 uppercase"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Professional Status & Salary */}
                      <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 space-y-3">
                        <span className="block text-[9px] text-[#1e40af] font-black uppercase tracking-wider">Employment & Qualification</span>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Joining Date</label>
                            <input
                              type="date"
                              value={kycJoiningDate}
                              onChange={(e) => setKycJoiningDate(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-medium focus:border-blue-500 cursor-pointer"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Current Base Drawing (₹)</label>
                            <input
                              type="number"
                              value={kycSalary}
                              onChange={(e) => setKycSalary(Number(e.target.value))}
                              placeholder="e.g. 28000"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-bold focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Highest Qualification Degree</label>
                          <input
                            type="text"
                            value={kycQualification}
                            onChange={(e) => setKycQualification(e.target.value)}
                            placeholder="e.g. B.Tech in CSE / MBA"
                            className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-medium focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* Nominees and Contact */}
                      <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 space-y-3">
                        <span className="block text-[9px] text-[#1e40af] font-black uppercase tracking-wider">Dependents & Permanent Address</span>

                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Nominees / Dependents (Relation)</label>
                          <input
                            type="text"
                            value={kycDependents}
                            onChange={(e) => setKycDependents(e.target.value)}
                            placeholder="Anita Banerjee (Spouse)"
                            className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-medium focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Full Correspondence Address</label>
                          <textarea
                            value={kycAddress}
                            onChange={(e) => setKycAddress(e.target.value)}
                            placeholder="Full residential location..."
                            rows={2}
                            className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-medium focus:border-blue-500 resize-none"
                          />
                        </div>
                      </div>

                      {/* Bank Details */}
                      <div className="bg-slate-50/50 border border-slate-100 rounded-lg p-3 space-y-3">
                        <span className="block text-[9px] text-[#1e40af] font-black uppercase tracking-wider">Payroll Direct Deposit Bank Account</span>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Bank Account No</label>
                            <input
                              type="text"
                              value={kycBankAc}
                              onChange={(e) => setKycBankAc(e.target.value)}
                              placeholder="918029341052"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-1">Bank IFSC Code</label>
                            <input
                              type="text"
                              value={kycBankIfsc}
                              onChange={(e) => setKycBankIfsc(e.target.value.toUpperCase())}
                              placeholder="ICIC0000102"
                              className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 font-mono font-medium focus:border-blue-500 uppercase"
                            />
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Submit Bar */}
                    <button
                      type="submit"
                      className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white py-2.5 rounded font-black text-xs transition cursor-pointer shadow-xs"
                    >
                      💾 Save & Synchronize KYC Profile
                    </button>
                  </form>
                );
              })()}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
