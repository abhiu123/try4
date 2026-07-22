/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  DollarSign, Users, Award, Shield, FileText, Printer, 
  Search, Sliders, ArrowUpRight, TrendingUp, AlertCircle, 
  CheckCircle, Landmark, CreditCard, ChevronRight, Calculator,
  Building, MapPin, Briefcase, Mail, Info, Download, Edit2, Check, Calendar
} from 'lucide-react';
import { DayRecord, EmployeeInfo } from '../types';

interface SalaryCompensationPortalProps {
  employees: EmployeeInfo[];
  allMonthsData: { [employeeId: string]: { [key: number]: DayRecord[] } };
  setEmployees: React.Dispatch<React.SetStateAction<EmployeeInfo[]>>;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigateToMonth: (monthIndex: number) => void;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

// Helper to convert number to English words for the Net Pay section
function numberToWords(num: number): string {
  if (num <= 0) return "Zero Rupees Only";
  
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", 
                "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  
  const helper = (n: number): string => {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "");
    if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 !== 0 ? " and " + helper(n % 100) : "");
    if (n < 100000) return helper(Math.floor(n / 1000)) + " Thousand" + (n % 1000 !== 0 ? " " + helper(n % 1000) : "");
    if (n < 10000000) return helper(Math.floor(n / 100000)) + " Lakh" + (n % 100000 !== 0 ? " " + helper(n % 100000) : "");
    return helper(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 !== 0 ? " " + helper(n % 10000000) : "");
  };

  return helper(Math.round(num)) + " Rupees Only";
}

export default function SalaryCompensationPortal({
  employees,
  allMonthsData,
  setEmployees,
  showToast,
  onNavigateToMonth
}: SalaryCompensationPortalProps) {
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(6); // Default to July (Month Index 6)
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || "EMP-2026-904");
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [showMasterPrintView, setShowMasterPrintView] = useState<boolean>(false);
  const [printMode, setPrintMode] = useState<'consolidated' | 'individual'>('consolidated');
  
  // Salary tuning states for direct adjustments
  const [editingBaseSalary, setEditingBaseSalary] = useState<boolean>(false);
  const [tempSalaryInput, setTempSalaryInput] = useState<string>('');

  // Selected Employee object
  const currentEmployee = useMemo(() => {
    return employees.find(e => e.id === selectedEmpId) || employees[0];
  }, [employees, selectedEmpId]);

  // Compute stats for all employees in the selected month
  const processedPayroll = useMemo(() => {
    return employees.map(emp => {
      // Base Salary: Use standard custom baseSalary or default to 26,000 as requested
      const baseSalary = emp.baseSalary ?? 26000;
      
      // Calculate per day salary based on Base Salary / 26
      const perDaySalary = Math.round(baseSalary / 26);
      
      // Count actual Absents in the selected month
      let absentDays = 0;
      const mData = allMonthsData[emp.id]?.[selectedMonthIdx] || [];
      mData.forEach(day => {
        if (day.attendanceStatus === 'A') {
          absentDays++;
        }
      });

      // Calculate total leaves taken in first 6 months (Jan-Jun) and second 6 months (Jul-Dec)
      let h1Leaves = 0;
      let h2Leaves = 0;
      for (let m = 0; m < 6; m++) {
        const monthDays = allMonthsData[emp.id]?.[m] || [];
        monthDays.forEach(day => {
          if (['CL', 'SL', 'EL'].includes(day.attendanceStatus)) {
            h1Leaves++;
          }
        });
      }
      for (let m = 6; m < 12; m++) {
        const monthDays = allMonthsData[emp.id]?.[m] || [];
        monthDays.forEach(day => {
          if (['CL', 'SL', 'EL'].includes(day.attendanceStatus)) {
            h2Leaves++;
          }
        });
      }

      // Compute unpaid leaves in the current selected month
      let unpaidLeaves = 0;
      let runningPeriodLeaves = 0;
      if (selectedMonthIdx < 6) {
        // H1 Running Count up to selectedMonthIdx
        for (let m = 0; m <= selectedMonthIdx; m++) {
          const monthDays = allMonthsData[emp.id]?.[m] || [];
          monthDays.forEach(day => {
            if (['CL', 'SL', 'EL'].includes(day.attendanceStatus)) {
              runningPeriodLeaves++;
              if (runningPeriodLeaves > 12) {
                if (m === selectedMonthIdx) {
                  unpaidLeaves++;
                }
              }
            }
          });
        }
      } else {
        // H2 Running Count from month index 6 to selectedMonthIdx
        for (let m = 6; m <= selectedMonthIdx; m++) {
          const monthDays = allMonthsData[emp.id]?.[m] || [];
          monthDays.forEach(day => {
            if (['CL', 'SL', 'EL'].includes(day.attendanceStatus)) {
              runningPeriodLeaves++;
              if (runningPeriodLeaves > 12) {
                if (m === selectedMonthIdx) {
                  unpaidLeaves++;
                }
              }
            }
          });
        }
      }

      // Absent & Leave Deductions
      const absentDeduction = absentDays * perDaySalary;
      const leaveDeduction = unpaidLeaves * perDaySalary;
      const LOPDeduction = absentDeduction + leaveDeduction;

      // New custom payroll components
      const hraAllowance = emp.hraAllowance ?? 0;
      const specialAllowance = emp.specialAllowance ?? 0;
      const customBonus = emp.customBonus ?? 0;
      const customDeduction = emp.customDeduction ?? 0;
      const advanceDeduction = emp.advanceDeduction ?? 0;
      const openingAdvance = emp.openingAdvance ?? 0;
      const duringMonthAdvance = emp.duringMonthAdvance ?? 0;

      // Count extra days worked (e.g. Sunday or Holiday work)
      let extraDays = 0;
      let lateDays = 0;
      mData.forEach(day => {
        if (day.isLate) {
          lateDays++;
        }
        if ((day.isSunday || day.isHoliday) && ['P', 'WFH', 'OD'].includes(day.attendanceStatus)) {
          extraDays++;
        }
      });

      // Spreadsheed alignment variables
      const workingDays = 26;
      const presentDays = Math.max(0, 26 - absentDays - unpaidLeaves);
      const netAttendance = presentDays + extraDays;
      
      const basicPaid = Math.round((baseSalary / 26) * netAttendance);
      const reimbursement = hraAllowance;
      const mobileAllowance = specialAllowance;
      const roundOff = customBonus;

      // Durga Puja Bonus: Paid in September (month index 8) before Durga Puja (October)
      // Formula: total 12 month salary divided by 12
      const durgaPujaBonus = selectedMonthIdx === 8 ? Math.round((baseSalary * 12) / 12) : 0;

      // Gross Earning (Basic + Reimbursement + Mobile + Round Off + Bonus)
      const grossEarning = Math.max(0, basicPaid + reimbursement + mobileAllowance + roundOff + durgaPujaBonus);

      // Taxes & statutory deductions as strictly requested:
      // 1. Professional Tax: ₹300 flat on base salary
      const professionalTax = baseSalary > 0 ? 300 : 0;

      // 2. PF: 12% on base salary ONLY for employees earning under ₹15,000 (otherwise ₹0)
      const PF = baseSalary < 15000 ? Math.round(baseSalary * 0.12) : 0;

      // 3. ESI: 0.75% of Gross Earning
      const ESI = Math.round(grossEarning * 0.0075);

      // 4. TDS: 10% on Gross salary
      const TDS = Math.round(grossEarning * 0.10);

      const totalDeductions = advanceDeduction + PF + ESI + TDS + professionalTax + customDeduction;
      const netSalary = Math.max(0, grossEarning - totalDeductions);

      const advanceDue = Math.max(0, openingAdvance + duringMonthAdvance - advanceDeduction);

      return {
        employee: emp,
        baseSalary,
        perDaySalary,
        absentDays,
        unpaidLeaves,
        absentDeduction,
        leaveDeduction,
        LOPDeduction,
        durgaPujaBonus,
        hraAllowance,
        specialAllowance,
        customBonus,
        customDeduction,
        advanceDeduction,
        openingAdvance,
        duringMonthAdvance,
        advanceDue,
        workingDays,
        presentDays,
        lateDays,
        extraDays,
        netAttendance,
        basicPaid,
        reimbursement,
        mobileAllowance,
        roundOff,
        grossEarning,
        professionalTax,
        PF,
        ESI,
        TDS,
        totalDeductions,
        netSalary,
        h1Leaves,
        h2Leaves
      };
    });
  }, [employees, allMonthsData, selectedMonthIdx]);

  // Combined stats for header summary indicators
  const payrollSummary = useMemo(() => {
    let totalBase = 0;
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    let totalAbsents = 0;
    let totalUnpaidLeaves = 0;
    let totalBonus = 0;

    let totalWorkingDays = 0;
    let totalPresentDays = 0;
    let totalLateDays = 0;
    let totalExtraDays = 0;
    let totalNetAttendance = 0;
    let totalBasicPaid = 0;
    let totalReimbursement = 0;
    let totalMobile = 0;
    let totalRoundOff = 0;
    let totalAdvanceDeduction = 0;
    let totalPF = 0;
    let totalESI = 0;
    let totalTDS = 0;
    let totalOpeningAdvance = 0;
    let totalDuringMonth = 0;
    let totalAdvanceDue = 0;

    processedPayroll.forEach(p => {
      totalBase += p.baseSalary;
      totalGross += p.grossEarning;
      totalDeductions += p.totalDeductions;
      totalNet += p.netSalary;
      totalAbsents += p.absentDays;
      totalUnpaidLeaves += p.unpaidLeaves;
      totalBonus += p.durgaPujaBonus;

      totalWorkingDays += p.workingDays;
      totalPresentDays += p.presentDays;
      totalLateDays += p.lateDays;
      totalExtraDays += p.extraDays;
      totalNetAttendance += p.netAttendance;
      totalBasicPaid += p.basicPaid;
      totalReimbursement += p.reimbursement;
      totalMobile += p.mobileAllowance;
      totalRoundOff += p.roundOff;
      totalAdvanceDeduction += p.advanceDeduction;
      totalPF += p.PF;
      totalESI += p.ESI;
      totalTDS += p.TDS;
      totalOpeningAdvance += p.openingAdvance;
      totalDuringMonth += p.duringMonthAdvance;
      totalAdvanceDue += p.advanceDue;
    });

    return {
      totalBase,
      totalGross,
      totalDeductions,
      totalNet,
      totalAbsents,
      totalUnpaidLeaves,
      totalBonus,
      totalWorkingDays,
      totalPresentDays,
      totalLateDays,
      totalExtraDays,
      totalNetAttendance,
      totalBasicPaid,
      totalReimbursement,
      totalMobile,
      totalRoundOff,
      totalAdvanceDeduction,
      totalPF,
      totalESI,
      totalTDS,
      totalOpeningAdvance,
      totalDuringMonth,
      totalAdvanceDue,
      avgNet: processedPayroll.length > 0 ? Math.round(totalNet / processedPayroll.length) : 0
    };
  }, [processedPayroll]);

  // Current active employee's computed payroll details
  const activePayroll = useMemo(() => {
    return processedPayroll.find(p => p.employee.id === selectedEmpId) || processedPayroll[0];
  }, [processedPayroll, selectedEmpId]);

  // Handle Base Salary edits
  const handleStartEditSalary = () => {
    setTempSalaryInput((currentEmployee?.baseSalary ?? 26000).toString());
    setEditingBaseSalary(true);
  };

  const handleSaveBaseSalary = () => {
    const parsed = parseInt(tempSalaryInput, 10);
    if (isNaN(parsed) || parsed < 0) {
      showToast("Please enter a valid salary amount.", "error");
      return;
    }

    setEmployees(prev => prev.map(emp => {
      if (emp.id === currentEmployee.id) {
        return {
          ...emp,
          baseSalary: parsed
        };
      }
      return emp;
    }));

    setEditingBaseSalary(false);
    showToast(`Base Salary for ${currentEmployee.name} updated to ₹${parsed.toLocaleString('en-IN')}`, "success");
  };

  // Filter and Search results for directory listing
  const filteredPayroll = useMemo(() => {
    return processedPayroll.filter(p => {
      const matchSearch = p.employee.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.employee.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = deptFilter === 'All' || p.employee.department === deptFilter;
      return matchSearch && matchDept;
    });
  }, [processedPayroll, searchQuery, deptFilter]);

  // Standard departments list
  const departments = [
    "Engineering Division", "Human Resources", "Operations", 
    "Product Management", "Design Studio", "Finance", 
    "Sales & Marketing", "IT Support", "Legal"
  ];

  return (
    <div className={`bg-slate-50/50 min-h-screen text-slate-800 ${showMasterPrintView ? "print:hidden" : ""}`} id="salary-compensation-portal">
      
      {/* Brand Header Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 text-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-white/10 p-1.5 rounded-lg border border-white/15">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-sm tracking-widest uppercase">PeopleStrong™ Compensation</span>
          </div>
          <h1 className="text-xl font-black tracking-tight mt-1">Salary & Compensation Management</h1>
          <p className="text-white/80 text-xs mt-1">
            Automated payroll generator conforming strictly to professional statutory rules (PT ₹300, PF 12% on ₹15K, ESI 0.75%, TDS 10%).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => {
              setShowMasterPrintView(true);
              showToast("Opening Master Salary Sheet print preview layout...", "info");
            }}
            className="w-full sm:w-auto bg-emerald-800/60 hover:bg-emerald-800/90 border border-emerald-500/30 text-white font-bold text-xs px-4 py-3 rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow-2xs"
          >
            <Printer className="w-4 h-4 text-emerald-300" />
            <span>Master Salary Sheet</span>
          </button>

          {/* Date Selector */}
          <div className="bg-white/10 border border-white/20 rounded-xl p-3 flex items-center space-x-3 text-xs w-full md:w-auto">
            <Calendar className="w-4 h-4 text-white/80 shrink-0" />
            <div className="flex-1">
              <span className="block text-[10px] text-white/60 font-bold uppercase">Processing Period</span>
              <select
                value={selectedMonthIdx}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setSelectedMonthIdx(idx);
                  showToast(`Switched payroll calculations to ${MONTH_NAMES[idx]} 2026`, "info");
                }}
                className="bg-transparent text-white font-bold text-xs focus:outline-hidden border-0 p-0 cursor-pointer font-sans"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx} className="text-slate-800 font-semibold">{m} 2026</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Analytics Widgets */}
      <div className="p-6 pb-0">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Payroll Outlay</span>
              <Landmark className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-800 mt-1">
              ₹{payrollSummary.totalNet.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Net cash disbursement</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Base Gross</span>
              <DollarSign className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-black text-slate-800 mt-1">
              ₹{payrollSummary.totalBase.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Before absents & taxes</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Deductions</span>
              <Shield className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-black text-rose-600 mt-1">
              ₹{payrollSummary.totalDeductions.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Taxes, PF, ESI, LOP</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Absents</span>
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600 mt-1">
              {payrollSummary.totalAbsents} days
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Salary deductions applied</div>
          </div>

          <div className="bg-white border border-[#bbf7d0] bg-emerald-50/10 rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-wider">Avg Take-home</span>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1">
              ₹{payrollSummary.avgNet.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Per employee average</div>
          </div>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Payroll Sheet Directory (7 cols on desktop) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col h-[650px]">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Monthly Payroll Register</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">Select any employee to view or edit their dynamic salary slip.</p>
            </div>
          </div>

          {/* Quick Registry Filters */}
          <div className="grid grid-cols-2 gap-2 mt-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded pl-7 pr-2 py-1 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 bg-white"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="border border-slate-200 rounded p-1 text-xs text-slate-700 bg-white font-semibold"
            >
              <option value="All">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Scrollable list */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 mt-3 pr-1">
            {filteredPayroll.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No matching payroll records found.
              </div>
            ) : (
              filteredPayroll.map(p => {
                const isSelected = p.employee.id === selectedEmpId;
                return (
                  <button
                    key={p.employee.id}
                    onClick={() => {
                      setSelectedEmpId(p.employee.id);
                      setEditingBaseSalary(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg transition flex items-center justify-between gap-2 text-xs font-semibold ${
                      isSelected 
                        ? 'bg-emerald-50/50 border border-emerald-200 text-emerald-900 shadow-3xs' 
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block font-bold text-slate-800 truncate">{p.employee.name}</span>
                      <span className="block text-[10px] text-slate-400 font-medium font-mono truncate">
                        {p.employee.id} • {p.employee.department}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block font-bold font-mono text-slate-800">
                        ₹{p.netSalary.toLocaleString('en-IN')}
                      </span>
                      <span className="block text-[9px] text-slate-400 font-bold font-mono">
                        {p.absentDays > 0 ? `${p.absentDays} Abs (-₹${p.LOPDeduction})` : '0 absents'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
          
          {/* Quick Notice */}
          <div className="border-t border-slate-100 pt-3 mt-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100 shrink-0">
            <div className="flex items-start space-x-2 text-[9px] text-slate-400 leading-normal font-medium">
              <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                Deductions recalculate live when changing months or updating attendance sheets. A full day deduction of <span className="font-bold text-slate-700">₹(Base / 26)</span> is deducted for every unexcused absent.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Detailed Corporate Salary Slip (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs relative" id="salary-slip-document">
            
            {/* Watermark Logo */}
            <div className="absolute right-8 top-28 text-slate-100/40 select-none pointer-events-none transform rotate-12 text-7xl font-black font-sans uppercase tracking-widest">
              PAID
            </div>

            {/* Slip Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-1">
                  <Building className="w-4 h-4 text-emerald-600" />
                  <span className="text-[10px] uppercase font-black tracking-widest text-emerald-700">{currentEmployee.companyName || "MKG Group"}</span>
                </div>
                <h3 className="text-lg font-black text-slate-800 tracking-tight mt-1">PAYSLIP FOR THE MONTH OF {MONTH_NAMES[selectedMonthIdx].toUpperCase()} 2026</h3>
                <p className="text-[10px] text-slate-400 font-mono">Document Ref: PS-2026-M0{selectedMonthIdx + 1}-{currentEmployee.id.split('-').pop()}</p>
              </div>

              <div className="text-right flex flex-col items-end gap-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-full font-mono">
                  CONFIDENTIAL
                </span>
                
                {/* Print button */}
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] px-2.5 py-1 rounded border border-slate-200 flex items-center space-x-1 transition cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>

            {/* Employee Information Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-b border-slate-100 text-[11px] font-semibold text-slate-600">
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Employee ID</span>
                <span className="text-slate-800 font-black font-mono">{currentEmployee.id}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Employee Name</span>
                <span className="text-slate-800 font-bold">{currentEmployee.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Designation</span>
                <span className="text-slate-800 font-bold">{currentEmployee.role}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Department</span>
                <span className="text-slate-800 font-bold">{currentEmployee.department}</span>
              </div>

              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Office Location</span>
                <span className="text-slate-800 font-medium">{currentEmployee.location}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Monthly Shift Timing</span>
                <span className="text-slate-800 font-mono">{currentEmployee.officeStartTime} - {currentEmployee.officeClosingTime}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Bank Account No</span>
                <span className="text-slate-800 font-mono font-medium">**********9821</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Payment Mode</span>
                <span className="text-slate-800 font-bold text-emerald-600">Bank Transfer</span>
              </div>
            </div>

            {/* Compensation Tuning Widget */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 my-4 flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center space-x-2.5">
                <Calculator className="w-4.5 h-4.5 text-slate-400" />
                <div>
                  <span className="text-slate-700 block font-bold">Tune Employee Base Salary</span>
                  <span className="text-[10px] text-slate-400 block font-medium">Standard baseline defaults to ₹26,000 for ₹1,000 daily wage.</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {editingBaseSalary ? (
                  <div className="flex items-center space-x-1">
                    <span className="text-slate-400 font-mono text-xs">₹</span>
                    <input
                      type="number"
                      value={tempSalaryInput}
                      onChange={(e) => setTempSalaryInput(e.target.value)}
                      className="border border-slate-300 rounded px-2 py-0.5 w-24 text-slate-800 font-mono text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      onClick={handleSaveBaseSalary}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-1 rounded transition cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-slate-800 font-black">
                      ₹{activePayroll.baseSalary.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={handleStartEditSalary}
                      className="p-1 text-[#1e40af] hover:text-blue-700 hover:bg-slate-200/50 rounded transition cursor-pointer"
                      title="Edit Base Salary"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Statutory Paid Leave & Bonus Trackers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
              {/* Paid Leave Tracker Card */}
              <div className="bg-amber-50/30 border border-amber-200/60 rounded-xl p-4 shadow-3xs" id="leave-quota-tracker">
                <div className="flex items-center space-x-2 border-b border-amber-100 pb-2 mb-2">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  <h4 className="text-[11px] font-black text-amber-900 uppercase tracking-wider">Statutory Leave Balance (24 Allowed/Year)</h4>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                  <div className="bg-white/80 p-2 rounded-lg border border-amber-100/50">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">H1 (Jan - Jun)</span>
                    <div className="flex justify-between items-baseline mt-1">
                      <span className="text-sm font-black text-slate-800 font-mono">
                        {activePayroll.h1Leaves} <span className="text-[10px] text-slate-400 font-normal">taken</span>
                      </span>
                      <span className={`text-[10px] font-black font-mono ${activePayroll.h1Leaves > 12 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {activePayroll.h1Leaves > 12 ? `${activePayroll.h1Leaves - 12} LOP` : `${12 - activePayroll.h1Leaves} left`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                      <div 
                        className={`h-1.5 rounded-full ${activePayroll.h1Leaves > 12 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${Math.min(100, (activePayroll.h1Leaves / 12) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/80 p-2 rounded-lg border border-amber-100/50">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">H2 (Jul - Dec)</span>
                    <div className="flex justify-between items-baseline mt-1">
                      <span className="text-sm font-black text-slate-800 font-mono">
                        {activePayroll.h2Leaves} <span className="text-[10px] text-slate-400 font-normal">taken</span>
                      </span>
                      <span className={`text-[10px] font-black font-mono ${activePayroll.h2Leaves > 12 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {activePayroll.h2Leaves > 12 ? `${activePayroll.h2Leaves - 12} LOP` : `${12 - activePayroll.h2Leaves} left`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                      <div 
                        className={`h-1.5 rounded-full ${activePayroll.h2Leaves > 12 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${Math.min(100, (activePayroll.h2Leaves / 12) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[9px] text-amber-800 leading-normal mt-2 font-medium">
                  • Limit of 12 paid leaves in H1 and 12 in H2. Any excess leaves are processed as Unpaid Leaves (LOP).
                </p>
              </div>

              {/* Durga Puja Bonus Tracker Card */}
              <div className="bg-emerald-50/20 border border-emerald-200/50 rounded-xl p-4 shadow-3xs" id="bonus-tracker">
                <div className="flex items-center space-x-2 border-b border-emerald-100 pb-2 mb-2">
                  <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                  <h4 className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">Durga Puja Bonus (Annual)</h4>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-emerald-100/50 text-[11px] font-semibold flex flex-col justify-between h-[68px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Bonus Pool Formula:</span>
                    <span className="font-mono bg-emerald-100/60 text-emerald-800 px-1.5 py-0.5 rounded text-[9px] font-black">
                      Σ(Base Salaries) ÷ 12
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline mt-1.5">
                    <span className="text-[10px] text-slate-400 font-medium">Disbursement Amount:</span>
                    <span className="text-base font-black text-emerald-700 font-mono">
                      ₹{(activePayroll.baseSalary).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <p className="text-[9px] text-emerald-800 leading-normal mt-2 font-medium">
                  {selectedMonthIdx === 8 ? (
                    <span className="font-bold text-emerald-700">🎉 Disbursed! Bonus has been added to this September payslip.</span>
                  ) : (
                    <span>Disbursed annually in <span className="font-bold">September</span> (the month before Durga Puja).</span>
                  )}
                </p>
              </div>
            </div>

            {/* Earnings & Deductions Tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold">
              
              {/* Earnings Column */}
              <div className="border-r border-slate-200">
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                  Earnings & Allowances
                </div>
                <div className="divide-y divide-slate-100 p-4 space-y-3">
                  <div className="flex justify-between items-center text-slate-700">
                    <div>
                      <span className="block font-bold">Basic Monthly Salary</span>
                      <span className="block text-[9px] text-slate-400 font-medium">Standard baseline rate</span>
                    </div>
                    <span className="font-mono">₹{activePayroll.baseSalary.toLocaleString('en-IN')}</span>
                  </div>

                  {activePayroll.durgaPujaBonus > 0 && (
                    <div className="flex justify-between items-center text-emerald-900 bg-emerald-50 p-2.5 rounded border border-emerald-200 mt-2">
                      <div>
                        <span className="block font-bold text-emerald-950">Durga Puja Bonus (Annual)</span>
                        <span className="block text-[9px] text-emerald-600 font-medium">
                          Formula: (12 months base salary) ÷ 12
                        </span>
                      </div>
                      <span className="font-mono font-black text-emerald-700 text-sm">₹{activePayroll.durgaPujaBonus.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">House Rent Allowance (HRA)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">HRA component</span>
                    </div>
                    <span className="font-mono text-slate-700">₹{(activePayroll.hraAllowance || 0).toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">Special Allowances</span>
                      <span className="block text-[9px] text-slate-400 font-medium">Conveyance & Medical</span>
                    </div>
                    <span className="font-mono text-slate-700">₹{(activePayroll.specialAllowance || 0).toLocaleString('en-IN')}</span>
                  </div>

                  {activePayroll.customBonus > 0 && (
                    <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100 bg-emerald-50/20 p-1.5 rounded">
                      <div>
                        <span className="block font-bold text-emerald-800">Custom Bonus / Incentive</span>
                        <span className="block text-[9px] text-slate-400 font-medium">Approved by Admin</span>
                      </div>
                      <span className="font-mono text-emerald-700 font-bold">₹{activePayroll.customBonus.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Deductions Column */}
              <div>
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                  Deductions & Offsets
                </div>
                <div className="divide-y divide-slate-100 p-4 space-y-3">
                  {/* LOP Deduction */}
                  <div className="flex justify-between items-center text-slate-700">
                    <div>
                      <span className="block font-bold">Loss of Pay (LOP) Deduction</span>
                      <div className="text-[9px] text-rose-500 font-bold space-y-0.5">
                        {activePayroll.absentDays > 0 && (
                          <div className="block">
                            • {activePayroll.absentDays} absent days @ ₹{activePayroll.perDaySalary}/day
                          </div>
                        )}
                        {activePayroll.unpaidLeaves > 0 && (
                          <div className="block text-amber-600">
                            • {activePayroll.unpaidLeaves} unpaid leaves @ ₹{activePayroll.perDaySalary}/day (Exceeded 12-day half-yearly quota)
                          </div>
                        )}
                        {activePayroll.absentDays === 0 && activePayroll.unpaidLeaves === 0 && (
                          <div className="block text-slate-400 font-medium">0 LOP days incurred</div>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-rose-600 font-bold">
                      -₹{activePayroll.LOPDeduction.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {activePayroll.customDeduction > 0 && (
                    <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100 bg-rose-50/20 p-1.5 rounded">
                      <div>
                        <span className="block font-bold text-rose-800">Custom Other Deduction</span>
                        <span className="block text-[9px] text-slate-400 font-medium">Applied by Admin</span>
                      </div>
                      <span className="font-mono text-rose-600 font-bold">-₹{activePayroll.customDeduction.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {/* Professional Tax */}
                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">Professional Tax (PT)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">Flat standard base tax</span>
                    </div>
                    <span className="font-mono text-slate-600">-₹{activePayroll.professionalTax}</span>
                  </div>

                  {/* PF */}
                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">Provident Fund (PF)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">12% on base (under ₹15,000 only)</span>
                    </div>
                    <span className="font-mono text-slate-600">-₹{activePayroll.PF}</span>
                  </div>

                  {/* ESI */}
                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">State Insurance (ESI)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">0.75% of Gross Earning</span>
                    </div>
                    <span className="font-mono text-slate-600">-₹{activePayroll.ESI}</span>
                  </div>

                  {/* TDS */}
                  <div className="flex justify-between items-center text-slate-700 pt-3 border-t border-slate-100">
                    <div>
                      <span className="block font-bold">Income Tax (TDS)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">10% on salary</span>
                    </div>
                    <span className="font-mono text-slate-600">-₹{activePayroll.TDS}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Calculations Summary Bar */}
            <div className="grid grid-cols-2 md:grid-cols-3 bg-slate-50 border border-slate-200 border-t-0 rounded-b-lg p-4 text-xs font-bold text-slate-600">
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Gross Earnings</span>
                <span className="text-slate-800 font-mono text-sm font-black">₹{activePayroll.grossEarning.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase text-[9px] font-bold font-sans">Total Deductions</span>
                <span className="text-rose-600 font-mono text-sm font-black">₹{activePayroll.totalDeductions.toLocaleString('en-IN')}</span>
              </div>
              <div className="col-span-2 md:col-span-1 border-t md:border-t-0 md:border-l border-slate-200 pt-2.5 md:pt-0 md:pl-4">
                <span className="text-slate-400 block uppercase text-[9px] font-bold">Net Take-Home Pay</span>
                <span className="text-[#1e40af] font-mono text-sm font-black">₹{activePayroll.netSalary.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Salary in Words */}
            <div className="mt-4 p-3 bg-blue-50/20 border border-[#bfdbfe]/50 rounded-lg text-xs font-semibold text-slate-700">
              <span className="text-slate-400 uppercase text-[9px] font-extrabold block tracking-wider">Amount in Words (Net Disbursed)</span>
              <span className="text-slate-800 font-bold italic block mt-0.5 font-sans">
                {numberToWords(activePayroll.netSalary)}
              </span>
            </div>

            {/* Compliance Message */}
            <div className="mt-4 text-[9px] text-slate-400 leading-normal font-medium flex items-center space-x-1.5 bg-slate-50 p-2.5 rounded border border-slate-100/80">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>This is an electronically generated statutory payslip for audit purpose. No physical signature is required. All values conform to standard labor taxation codes.</span>
            </div>

            {/* Signature Block (For print style) */}
            <div className="hidden print:flex justify-between items-center pt-12 mt-12 border-t border-dashed border-slate-300 text-xs font-bold">
              <div className="text-center w-40">
                <div className="h-10" />
                <div className="border-t border-slate-400 pt-1 text-slate-600 font-sans">Employee Signature</div>
              </div>
              <div className="text-center w-40">
                <div className="h-10" />
                <div className="border-t border-slate-400 pt-1 text-slate-600 font-sans">Authorized HR Officer</div>
              </div>
            </div>

          </div>

          {/* Quick Roster Sync Shortcut */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center space-x-3">
              <div className="bg-[#1e40af]/10 p-2 rounded-lg text-[#1e40af]">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-700 block font-bold">Sync with Worksheet Sheets</span>
                <span className="text-[10px] text-slate-400 block font-medium">
                  Directly review this employee's daily clock in/out sheets for {MONTH_NAMES[selectedMonthIdx]}.
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onNavigateToMonth(selectedMonthIdx);
              }}
              className="bg-[#1e40af] hover:bg-[#2563eb] text-white px-3 py-1.5 rounded font-semibold text-[10px] transition cursor-pointer flex items-center space-x-1"
            >
              <span>View Worksheet</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

        </div>

      </div>

      {/* Elegant replication of physical spreadsheet (Master Salary Sheet Modal) */}
      {showMasterPrintView && (
        <div className="fixed inset-0 bg-slate-100 z-50 overflow-auto p-6 print:absolute print:inset-0 print:bg-white print:p-0 print:z-50 flex flex-col" id="master-salary-sheet-modal">
          {/* Screen header with Action Buttons (Hidden when printing!) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4 print:hidden shrink-0">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Master Salary Sheet Print & Export Preview</h2>
              <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Styled to match traditional corporate salary book. Choose layout mode below.</p>
            </div>

            {/* Print Mode Selector Toggle */}
            <div className="bg-slate-100 p-1 rounded-lg flex space-x-1 border border-slate-200">
              <button
                onClick={() => setPrintMode('consolidated')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition duration-150 cursor-pointer ${
                  printMode === 'consolidated'
                    ? 'bg-[#1e40af] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/50'
                }`}
              >
                📊 Consolidated Register
              </button>
              <button
                onClick={() => setPrintMode('individual')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition duration-150 cursor-pointer ${
                  printMode === 'individual'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/50'
                }`}
              >
                👤 Individual Sheets (1 Page/Employee)
              </button>
            </div>

            <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
              <button
                onClick={() => window.print()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer flex items-center space-x-2 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              <button
                onClick={() => setShowMasterPrintView(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>

          {/* Elegant replication of physical spreadsheet */}
          <div className="flex-1 print:p-0 print:border-0 print:shadow-none font-sans overflow-auto">
            {printMode === 'consolidated' ? (
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs">
                <div className="text-center mb-6">
                  <h2 className="text-lg font-black tracking-tight text-slate-900 uppercase">Master Salary & Compensation Sheet</h2>
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mt-0.5">
                    For the Month of {MONTH_NAMES[selectedMonthIdx]} 2026
                  </p>
                </div>

                <table className="w-full text-[10px] border-collapse border-2 border-slate-800 text-left font-semibold text-slate-800">
                  <thead className="bg-slate-100 uppercase tracking-wider text-center">
                    {/* Level 1 Header */}
                    <tr className="border-b-2 border-slate-800">
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 text-center font-bold">Sl. No.</th>
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 font-bold">Co. Name</th>
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 font-bold">Name</th>
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 font-bold">New Basic</th>
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 font-bold">Working Days</th>
                      <th colSpan={4} className="border-r border-slate-400 border-b p-1 font-bold bg-amber-50/40">Attendance</th>
                      <th colSpan={5} className="border-r border-slate-400 border-b p-1 font-bold bg-emerald-50/40">Total Earnings</th>
                      <th colSpan={5} className="border-r border-slate-400 border-b p-1 font-bold bg-rose-50/40">Total Deduction</th>
                      <th rowSpan={2} className="border-r border-slate-400 p-1.5 font-bold text-blue-800 bg-blue-50/40">Salary Payable</th>
                      <th colSpan={3} className="p-1 font-bold bg-indigo-50/40">Salary Advance</th>
                    </tr>
                    {/* Level 2 Header */}
                    <tr className="border-b-2 border-slate-800">
                      {/* Attendance */}
                      <th className="border-r border-slate-400 p-1 font-bold bg-amber-50/20">Present</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-amber-50/20">Late (Ded.)</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-amber-50/20">Extra</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-amber-50/20 text-amber-900">Net Att.</th>
                      {/* Total Earnings */}
                      <th className="border-r border-slate-400 p-1 font-bold bg-emerald-50/20">Basic</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-emerald-50/20">Reimb.</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-emerald-50/20">Mobile</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-emerald-50/20">Round Off</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-emerald-700 text-white">Total</th>
                      {/* Total Deduction */}
                      <th className="border-r border-slate-400 p-1 font-bold bg-rose-50/20">Advance</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-rose-50/20">P.F.</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-rose-50/20">ESI</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-rose-50/20">TDS</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-rose-700 text-white">Total</th>
                      {/* Salary Advance */}
                      <th className="border-r border-slate-400 p-1 font-bold bg-indigo-50/20">Opening</th>
                      <th className="border-r border-slate-400 p-1 font-bold bg-indigo-50/20">During Mon.</th>
                      <th className="p-1 font-bold bg-indigo-50/20 text-indigo-900">Due</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-center">
                    {processedPayroll.map((p, idx) => (
                      <tr key={p.employee.id} className="border-b border-slate-300 hover:bg-slate-50/50">
                        <td className="border-r border-slate-400 p-1.5 font-bold text-slate-500 text-center">{idx + 1}</td>
                        <td className="border-r border-slate-400 p-1.5 font-sans font-bold text-slate-700 uppercase text-left">{p.employee.companyName || "MKG Group"}</td>
                        <td className="border-r border-slate-400 p-1.5 font-sans font-bold text-slate-800 text-left">{p.employee.name}</td>
                        <td className="border-r border-slate-400 p-1.5 text-right font-bold text-slate-700">₹{p.baseSalary.toLocaleString('en-IN')}</td>
                        <td className="border-r border-slate-400 p-1.5 text-center text-slate-600">{p.workingDays}</td>
                        
                        {/* Attendance values */}
                        <td className="border-r border-slate-400 p-1 text-slate-700">{p.presentDays.toFixed(1)}</td>
                        <td className="border-r border-slate-400 p-1 text-slate-500">{p.lateDays > 0 ? p.lateDays.toFixed(1) : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-slate-500">{p.extraDays > 0 ? p.extraDays.toFixed(1) : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-amber-900 font-extrabold">{p.netAttendance.toFixed(1)}</td>

                        {/* Total Earnings */}
                        <td className="border-r border-slate-400 p-1 text-right">₹{p.basicPaid.toLocaleString('en-IN')}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.reimbursement > 0 ? `₹${p.reimbursement.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.mobileAllowance > 0 ? `₹${p.mobileAllowance.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.roundOff > 0 ? `₹${p.roundOff.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right font-black text-emerald-800 bg-emerald-50/20">₹{p.grossEarning.toLocaleString('en-IN')}</td>

                        {/* Total Deduction */}
                        <td className="border-r border-slate-400 p-1 text-right">{p.advanceDeduction > 0 ? `₹${p.advanceDeduction.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.PF > 0 ? `₹${p.PF.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.ESI > 0 ? `₹${p.ESI.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.TDS > 0 ? `₹${p.TDS.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right font-black text-rose-800 bg-rose-50/20">₹{p.totalDeductions.toLocaleString('en-IN')}</td>

                        {/* Salary Payable */}
                        <td className="border-r border-slate-400 p-1 text-right font-extrabold text-blue-900 bg-blue-50/20">₹{p.netSalary.toLocaleString('en-IN')}</td>

                        {/* Salary Advance ledgers */}
                        <td className="border-r border-slate-400 p-1 text-right">{p.openingAdvance > 0 ? `₹${p.openingAdvance.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="border-r border-slate-400 p-1 text-right">{p.duringMonthAdvance > 0 ? `₹${p.duringMonthAdvance.toLocaleString('en-IN')}` : "-"}</td>
                        <td className="p-1 text-right font-bold text-indigo-900 bg-indigo-50/10">{p.advanceDue > 0 ? `₹${p.advanceDue.toLocaleString('en-IN')}` : "-"}</td>
                      </tr>
                    ))}

                    {/* ALL TOTAL SUMMARY ROW */}
                    <tr className="bg-slate-100 font-bold border-t-2 border-slate-800 text-slate-900 uppercase">
                      <td colSpan={3} className="border-r border-slate-400 p-2 text-right font-extrabold text-xs">ALL TOTAL</td>
                      <td className="border-r border-slate-400 p-2 text-right font-extrabold">₹{payrollSummary.totalBase.toLocaleString('en-IN')}</td>
                      <td className="border-r border-slate-400 p-2 text-center text-slate-500">-</td>
                      
                      <td className="border-r border-slate-400 p-2 text-slate-700">{payrollSummary.totalPresentDays.toFixed(1)}</td>
                      <td className="border-r border-slate-400 p-2 text-slate-500">{payrollSummary.totalLateDays > 0 ? payrollSummary.totalLateDays.toFixed(1) : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-slate-500">{payrollSummary.totalExtraDays > 0 ? payrollSummary.totalExtraDays.toFixed(1) : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-amber-955 font-extrabold">{payrollSummary.totalNetAttendance.toFixed(1)}</td>

                      <td className="border-r border-slate-400 p-2 text-right">₹{payrollSummary.totalBasicPaid.toLocaleString('en-IN')}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalReimbursement > 0 ? `₹${payrollSummary.totalReimbursement.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalMobile > 0 ? `₹${payrollSummary.totalMobile.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalRoundOff > 0 ? `₹${payrollSummary.totalRoundOff.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right font-black text-emerald-955 bg-emerald-100/50">₹{payrollSummary.totalGross.toLocaleString('en-IN')}</td>

                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalAdvanceDeduction > 0 ? `₹${payrollSummary.totalAdvanceDeduction.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalPF > 0 ? `₹${payrollSummary.totalPF.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalESI > 0 ? `₹${payrollSummary.totalESI.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalTDS > 0 ? `₹${payrollSummary.totalTDS.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right font-black text-rose-955 bg-rose-100/50">₹{payrollSummary.totalDeductions.toLocaleString('en-IN')}</td>

                      <td className="border-r border-slate-400 p-2 text-right font-black text-blue-955 bg-blue-100/50">₹{payrollSummary.totalNet.toLocaleString('en-IN')}</td>

                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalOpeningAdvance > 0 ? `₹${payrollSummary.totalOpeningAdvance.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="border-r border-slate-400 p-2 text-right">{payrollSummary.totalDuringMonth > 0 ? `₹${payrollSummary.totalDuringMonth.toLocaleString('en-IN')}` : "-"}</td>
                      <td className="p-2 text-right font-black text-indigo-955 bg-indigo-100/30">{payrollSummary.totalAdvanceDue > 0 ? `₹${payrollSummary.totalAdvanceDue.toLocaleString('en-IN')}` : "-"}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Signature & Audit block on printed sheet */}
                <div className="hidden print:flex justify-between items-center pt-20 mt-16 text-xs font-bold font-sans">
                  <div className="text-center w-52">
                    <div className="h-12 border-b border-slate-500 w-full" />
                    <p className="mt-1 text-slate-700">Accountant Signature</p>
                  </div>
                  <div className="text-center w-52">
                    <div className="h-12 border-b border-slate-500 w-full" />
                    <p className="mt-1 text-slate-700">HR Manager Verification</p>
                  </div>
                  <div className="text-center w-52">
                    <div className="h-12 border-b border-slate-500 w-full" />
                    <p className="mt-1 text-slate-700">Director / Approved Signatory</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8 print:space-y-0">
                {processedPayroll.map((p, idx) => (
                  <div
                    key={p.employee.id}
                    className="bg-white border border-slate-200 p-8 rounded-2xl shadow-xs max-w-4xl mx-auto print:border-0 print:shadow-none print:p-0 print:m-0"
                    style={{ pageBreakAfter: 'always', breakAfter: 'page' }}
                  >
                    {/* Header */}
                    <div className="border-b-2 border-slate-800 pb-4 mb-6 flex justify-between items-start">
                      <div>
                        <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">{p.employee.companyName || "MKG Group"}</h2>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Salary & Compensation Register</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block bg-slate-100 border border-slate-200 text-slate-700 font-extrabold text-[10px] px-2.5 py-1 rounded font-mono uppercase">
                          Month: {MONTH_NAMES[selectedMonthIdx]} 2026
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 font-mono">Sl. No: {idx + 1} • Emp ID: {p.employee.id}</p>
                      </div>
                    </div>

                    {/* Employee Profile Metadata */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-[11px] mb-6">
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Employee Name</span>
                        <span className="text-slate-800 block font-bold mt-0.5">{p.employee.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Designation</span>
                        <span className="text-slate-800 block font-bold mt-0.5">{p.employee.role}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Department</span>
                        <span className="text-slate-800 block font-bold mt-0.5">{p.employee.department}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase font-bold text-[9px]">Joining Date</span>
                        <span className="text-slate-800 block font-mono font-bold mt-0.5">{p.employee.joiningDate || '2026-01-01'}</span>
                      </div>
                    </div>

                    {/* Attendance Metrics */}
                    <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Attendance Summary</h3>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6 text-center text-[10px] font-bold">
                      <div className="bg-slate-50 border border-slate-150 rounded-lg p-2">
                        <span className="text-slate-400 block text-[8px] uppercase">Working Days</span>
                        <span className="text-slate-800 font-mono text-xs block font-black mt-0.5">{p.workingDays}</span>
                      </div>
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-2">
                        <span className="text-emerald-600 block text-[8px] uppercase">Present Days</span>
                        <span className="text-emerald-800 font-mono text-xs block font-black mt-0.5">{p.presentDays.toFixed(1)}</span>
                      </div>
                      <div className="bg-rose-50/50 border border-rose-100 rounded-lg p-2">
                        <span className="text-rose-600 block text-[8px] uppercase">Absents</span>
                        <span className="text-rose-800 font-mono text-xs block font-black mt-0.5">{p.absentDays.toFixed(1)}</span>
                      </div>
                      <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-2">
                        <span className="text-amber-600 block text-[8px] uppercase">Unpaid Leaves</span>
                        <span className="text-amber-800 font-mono text-xs block font-black mt-0.5">{p.unpaidLeaves.toFixed(1)}</span>
                      </div>
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-2">
                        <span className="text-indigo-600 block text-[8px] uppercase">Extra Days</span>
                        <span className="text-indigo-800 font-mono text-xs block font-black mt-0.5">{p.extraDays > 0 ? p.extraDays.toFixed(1) : "-"}</span>
                      </div>
                      <div className="bg-[#1e40af]/5 border border-blue-100 rounded-lg p-2">
                        <span className="text-[#1e40af] block text-[8px] uppercase">Net Attendance</span>
                        <span className="text-blue-900 font-mono text-xs block font-black mt-0.5">{p.netAttendance.toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Breakdown Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-200 rounded-xl overflow-hidden text-xs font-semibold mb-6">
                      {/* Earnings */}
                      <div className="border-r border-slate-200">
                        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Earnings & Allowances
                        </div>
                        <div className="divide-y divide-slate-100 p-4 space-y-3">
                          <div className="flex justify-between items-center text-slate-700">
                            <div>
                              <span className="block font-bold text-[11px]">Basic Pay Rate</span>
                              <span className="block text-[8px] text-slate-400 font-medium">Standard baseline scale</span>
                            </div>
                            <span className="font-mono text-slate-700">₹{p.baseSalary.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">Basic Salary Paid</span>
                              <span className="block text-[8px] text-slate-400 font-medium">Based on Net Attendance</span>
                            </div>
                            <span className="font-mono text-slate-800 font-bold">₹{p.basicPaid.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">House Rent Allowance (HRA)</span>
                              <span className="block text-[8px] text-slate-400 font-medium">Standard HRA component</span>
                            </div>
                            <span className="font-mono text-slate-700">₹{p.reimbursement.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">Special Allowances</span>
                              <span className="block text-[8px] text-slate-400 font-medium">Conveyance & Medical</span>
                            </div>
                            <span className="font-mono text-slate-700">₹{p.mobileAllowance.toLocaleString('en-IN')}</span>
                          </div>
                          {p.customBonus > 0 && (
                            <div className="flex justify-between items-center text-emerald-800 pt-3 bg-emerald-50/30 px-2 py-1 rounded">
                              <div>
                                <span className="block font-bold text-[11px]">Custom Bonus / Incentive</span>
                                <span className="block text-[8px] text-slate-400 font-medium">Approved by Admin</span>
                              </div>
                              <span className="font-mono font-bold">₹{p.customBonus.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                          {p.durgaPujaBonus > 0 && (
                            <div className="flex justify-between items-center text-emerald-800 pt-3 bg-emerald-100/50 px-2 py-1 rounded">
                              <div>
                                <span className="block font-bold text-[11px]">Durga Puja Bonus</span>
                                <span className="block text-[8px] text-emerald-600 font-medium">Annual Festival Allowance</span>
                              </div>
                              <span className="font-mono font-black text-emerald-700">₹{p.durgaPujaBonus.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Deductions */}
                      <div>
                        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider">
                          Deductions & Offsets
                        </div>
                        <div className="divide-y divide-slate-100 p-4 space-y-3">
                          <div className="flex justify-between items-center text-slate-700">
                            <div>
                              <span className="block font-bold text-[11px]">Loss of Pay (LOP) Deduction</span>
                              <span className="block text-[8px] text-rose-500 font-medium">
                                {p.absentDays + p.unpaidLeaves > 0 
                                  ? `${p.absentDays + p.unpaidLeaves} LOP days @ ₹${p.perDaySalary}/day`
                                  : 'No LOP days incurred'
                                }
                              </span>
                            </div>
                            <span className="font-mono text-rose-600 font-bold">-₹{p.LOPDeduction.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">Professional Tax (PT)</span>
                              <span className="block text-[8px] text-slate-400 font-medium">Flat standard base tax</span>
                            </div>
                            <span className="font-mono text-slate-600">-₹{p.professionalTax}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">Provident Fund (PF)</span>
                              <span className="block text-[8px] text-slate-400 font-medium">12% on base (under ₹15k only)</span>
                            </div>
                            <span className="font-mono text-slate-600">-₹{p.PF}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">State Insurance (ESI)</span>
                              <span className="block text-[8px] text-slate-400 font-medium">0.75% of Gross Earning</span>
                            </div>
                            <span className="font-mono text-slate-600">-₹{p.ESI}</span>
                          </div>
                          <div className="flex justify-between items-center text-slate-700 pt-3">
                            <div>
                              <span className="block font-bold text-[11px]">Income Tax (TDS)</span>
                              <span className="block text-[8px] text-slate-400 font-medium">10% of Gross Earnings</span>
                            </div>
                            <span className="font-mono text-slate-600">-₹{p.TDS}</span>
                          </div>
                          {p.customDeduction > 0 && (
                            <div className="flex justify-between items-center text-rose-800 pt-3 bg-rose-50/30 px-2 py-1 rounded">
                              <div>
                                <span className="block font-bold text-[11px]">Custom Deduction</span>
                                <span className="block text-[8px] text-slate-400 font-medium">Applied by Admin</span>
                              </div>
                              <span className="font-mono text-rose-600 font-bold">-₹{p.customDeduction.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                          {p.advanceDeduction > 0 && (
                            <div className="flex justify-between items-center text-indigo-800 pt-3 bg-indigo-50/30 px-2 py-1 rounded">
                              <div>
                                <span className="block font-bold text-[11px]">Salary Advance Deduction</span>
                                <span className="block text-[8px] text-slate-400 font-medium">Recovered this month</span>
                              </div>
                              <span className="font-mono text-indigo-600 font-bold">-₹{p.advanceDeduction.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Summary Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 bg-slate-50 border border-slate-200 rounded-xl p-4.5 text-[11px] font-bold text-slate-600 mb-4 gap-4">
                      <div>
                        <span className="text-slate-400 block uppercase text-[9px] font-bold">Gross Earnings</span>
                        <span className="text-slate-800 font-mono text-sm font-black">₹{p.grossEarning.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block uppercase text-[9px] font-bold">Total Deductions</span>
                        <span className="text-rose-600 font-mono text-sm font-black">₹{p.totalDeductions.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="md:border-l md:border-slate-200 md:pl-4">
                        <span className="text-slate-400 block uppercase text-[9px] font-bold">Net Salary Payable</span>
                        <span className="text-[#1e40af] font-mono text-sm font-black">₹{p.netSalary.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {/* Amount in words */}
                    <div className="p-3 bg-blue-50/25 border border-blue-100 rounded-lg text-[10px] font-semibold text-slate-700 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <span className="text-slate-400 uppercase text-[8px] font-extrabold block tracking-wider">Amount in Words</span>
                        <span className="text-slate-800 font-bold italic block mt-0.5">{numberToWords(p.netSalary)}</span>
                      </div>
                      {p.employee.bankAccountNo && (
                        <div className="text-left sm:text-right">
                          <span className="text-slate-400 uppercase text-[8px] font-extrabold block tracking-wider">Bank Transfer Details</span>
                          <span className="text-slate-700 font-mono font-bold block mt-0.5">{p.employee.bankAccountNo} ({p.employee.bankIfsc})</span>
                        </div>
                      )}
                    </div>

                    {/* Advance Tracker Ledger */}
                    {(p.openingAdvance > 0 || p.duringMonthAdvance > 0 || p.advanceDeduction > 0) && (
                      <div className="mb-6">
                        <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Advance Ledger Summary</h4>
                        <div className="grid grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3 text-[10px] font-bold text-slate-600 text-center">
                          <div>
                            <span className="text-slate-400 block text-[8px] uppercase">Opening Balance</span>
                            <span className="text-slate-800 block mt-0.5 font-mono">₹{p.openingAdvance.toLocaleString('en-IN')}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[8px] uppercase">Paid in Month</span>
                            <span className="text-slate-800 block mt-0.5 font-mono">₹{p.duringMonthAdvance.toLocaleString('en-IN')}</span>
                          </div>
                          <div>
                            <span className="text-rose-400 block text-[8px] uppercase">Deducted (Recovered)</span>
                            <span className="text-rose-600 block mt-0.5 font-mono">-₹{p.advanceDeduction.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="border-l border-slate-200">
                            <span className="text-indigo-400 block text-[8px] uppercase">Remaining Due</span>
                            <span className="text-indigo-900 block mt-0.5 font-mono font-black">₹{p.advanceDue.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Signatures block */}
                    <div className="flex justify-between items-center pt-12 mt-8 border-t border-dashed border-slate-300 text-[10px] font-bold">
                      <div className="text-center w-40">
                        <div className="h-8" />
                        <div className="border-t border-slate-300 pt-1 text-slate-500">Employee Signature</div>
                      </div>
                      <div className="text-center w-40">
                        <div className="h-8" />
                        <div className="border-t border-slate-300 pt-1 text-slate-500">HR Verification</div>
                      </div>
                      <div className="text-center w-40">
                        <div className="h-8" />
                        <div className="border-t border-slate-300 pt-1 text-slate-500">Director / Approved Signatory</div>
                      </div>
                    </div>

                    <p className="text-[8px] text-slate-400 leading-normal font-medium text-center mt-12">
                      This is an electronically generated statutory document for corporate record keeping.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
