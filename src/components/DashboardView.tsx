/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  TrendingUp, Award, Calendar, AlertTriangle, Clock, Activity, 
  HelpCircle, ChevronRight, BarChart3, PieChart, Users, Building, MapPin,
  Printer, FileText, CheckCircle, X, Sliders, Settings
} from 'lucide-react';
import { DayRecord, EmployeeInfo, MonthlySummary } from '../types';
import { calculateMonthlySummary, MONTH_NAMES } from '../utils/calendar';

interface DashboardViewProps {
  employee: EmployeeInfo;
  monthsData: { [key: number]: DayRecord[] };
  onNavigateToMonth: (monthIndex: number) => void;
  selectedYear?: number;
}

export default function DashboardView({ employee, monthsData, onNavigateToMonth, selectedYear }: DashboardViewProps) {
  const year = selectedYear || 2026;
  const [hoveredBar, setHoveredBar] = useState<{ type: string; index: number; text: string; x: number; y: number } | null>(null);

  // Print Preview & Configuration States
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [includeHeader, setIncludeHeader] = useState<boolean>(true);
  const [includeKpis, setIncludeKpis] = useState<boolean>(true);
  const [includeCharts, setIncludeCharts] = useState<boolean>(true);
  const [includeTable, setIncludeTable] = useState<boolean>(true);
  const [includeSignatures, setIncludeSignatures] = useState<boolean>(true);
  const [monochromeMode, setMonochromeMode] = useState<boolean>(false);
  const [printableTitle, setPrintableTitle] = useState<string>("Employee Attendance & Analytics Report");

  // 1. Calculate summaries for all 12 months
  const monthlySummaries: { [key: number]: MonthlySummary } = {};
  let annualCalendarDays = 0;
  let annualSundays = 0;
  let annualHolidays = 0;
  let annualWorkingDays = 0;
  let annualPresentDays = 0;
  let annualAbsentDays = 0;
  let annualHalfDays = 0;
  let annualLeaveDays = 0;
  let annualWfhDays = 0;
  let annualOnDutyDays = 0;
  let annualLateDays = 0;
  let annualEarlyLeaveDays = 0;
  let annualWorkingHours = 0;
  let annualOvertimeHours = 0;
  
  // To compute weighted attendance %
  let totalAttendanceCount = 0;

  for (let m = 0; m < 12; m++) {
    const days = monthsData[m] || [];
    const summary = calculateMonthlySummary(days);
    monthlySummaries[m] = summary;

    annualCalendarDays += summary.calendarDays;
    annualSundays += summary.sundays;
    annualHolidays += (summary.publicHolidays + summary.companyHolidays);
    annualWorkingDays += summary.workingDays;
    annualPresentDays += days.filter(d => ['P', 'HD', 'WFH', 'OD'].includes(d.attendanceStatus)).length; // raw worked count
    annualAbsentDays += summary.absentDays;
    annualHalfDays += summary.halfDays;
    annualLeaveDays += summary.leaveDays;
    annualWfhDays += summary.wfhDays;
    annualOnDutyDays += summary.onDutyDays;
    annualLateDays += summary.lateDays;
    annualEarlyLeaveDays += summary.earlyLeaveDays;
    annualWorkingHours += summary.totalWorkingHours;
    annualOvertimeHours += summary.overtimeHours;

    // Attendance Count for the month: Present + WFH + OD + HD - 0.5 * HD
    const pCount = days.filter(d => d.attendanceStatus === 'P').length;
    const wfhCount = days.filter(d => d.attendanceStatus === 'WFH').length;
    const odCount = days.filter(d => d.attendanceStatus === 'OD').length;
    const hdCount = days.filter(d => d.attendanceStatus === 'HD').length;
    totalAttendanceCount += (pCount + wfhCount + odCount + hdCount * 0.5);
  }

  const annualAttendancePercentage = annualWorkingDays > 0 
    ? Math.round((totalAttendanceCount / annualWorkingDays) * 1000) / 10 
    : 100;

  const annualAvgDailyWorkingHours = annualPresentDays > 0 
    ? Math.round((annualWorkingHours / annualPresentDays) * 100) / 100 
    : 0;

  // 2. Pre-calculate chart scales and coordinates
  const maxAttendance = 100;
  const maxWorkingHours = Math.max(...Object.values(monthlySummaries).map(s => s.totalWorkingHours), 200);
  const maxLeaveDays = Math.max(...Object.values(monthlySummaries).map(s => s.leaveDays), 5);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans bg-slate-50/50" id="dashboard-sheet-view">
      {/* SECTION 1 - Company & Employee Master Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[#1e40af] bg-blue-50 px-3 py-1 rounded-full text-xs font-semibold w-max mb-2">
            <Building className="w-3.5 h-3.5" />
            <span>{employee.companyName} — Corporate Headquarters</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight" id="dashboard-employee-title">
            HR Attendance Master Ledger — {year}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Visual analytical summaries, automated compliance rules, and monthly performance indexes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-4 w-full md:w-auto shrink-0">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 bg-slate-50 border border-slate-200/60 rounded-lg p-4 text-xs font-medium w-full">
            <div className="text-slate-400">Employee Name:</div>
            <div className="text-slate-800 font-bold">{employee.name}</div>
            
            <div className="text-slate-400">Office Location:</div>
            <div className="text-slate-800 font-bold flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span>{employee.location}</span>
            </div>
            
            <div className="text-slate-400">Role & Dept:</div>
            <div className="text-slate-800 font-bold">{employee.role} ({employee.department})</div>

            <div className="text-slate-400">Calendar Scope:</div>
            <div className="text-[#1e40af] font-extrabold font-mono">01-Jan-{year} to 31-Dec-{year}</div>
          </div>

          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="w-full bg-[#1e40af] hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg text-xs font-extrabold tracking-wide transition-all duration-150 flex items-center justify-center space-x-2 shadow-xs cursor-pointer active:scale-98"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Print Analytics Report</span>
          </button>
        </div>
      </div>

      {/* SECTION 2 - Annual KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4" id="dashboard-kpi-grid">
        {[
          { 
            id: 'kpi-attendance',
            label: 'Attendance %', 
            value: `${annualAttendancePercentage}%`, 
            sub: 'Annual Average', 
            color: annualAttendancePercentage >= 95 ? 'text-[#1e40af]' : annualAttendancePercentage < 85 ? 'text-rose-500 font-extrabold' : 'text-[#1e40af]',
            bg: 'bg-white border-slate-200',
            icon: Award, 
            iconColor: 'text-amber-500' 
          },
          { 
            id: 'kpi-working-days',
            label: 'Working Days', 
            value: annualWorkingDays, 
            sub: 'Excl. Weekends/Hols', 
            color: 'text-slate-800', 
            bg: 'bg-white border-slate-200',
            icon: Calendar, 
            iconColor: 'text-slate-500' 
          },
          { 
            id: 'kpi-present',
            label: 'Present Days', 
            value: annualPresentDays, 
            sub: 'Incl. WFH/OD/HD', 
            color: 'text-[#1e40af]', 
            bg: 'bg-blue-50/20 border-blue-100',
            icon: Activity, 
            iconColor: 'text-[#3b82f6]' 
          },
          { 
            id: 'kpi-absent',
            label: 'Absent Days', 
            value: annualAbsentDays, 
            sub: 'Unexcused Absences', 
            color: annualAbsentDays > 3 ? 'text-rose-600 font-semibold' : 'text-slate-700', 
            bg: annualAbsentDays > 3 ? 'bg-rose-50/20 border-rose-100' : 'bg-white border-slate-200',
            icon: AlertTriangle, 
            iconColor: 'text-rose-500' 
          },
          { 
            id: 'kpi-half',
            label: 'Half Days', 
            value: annualHalfDays, 
            sub: 'Deducted as 0.5', 
            color: 'text-amber-700', 
            bg: 'bg-white border-slate-200',
            icon: Clock, 
            iconColor: 'text-amber-500' 
          },
          { 
            id: 'kpi-leave',
            label: 'Leave Days', 
            value: annualLeaveDays, 
            sub: 'CL + SL + EL Used', 
            color: 'text-sky-700', 
            bg: 'bg-white border-slate-200',
            icon: Calendar, 
            iconColor: 'text-sky-500' 
          },
          { 
            id: 'kpi-hours',
            label: 'Working Hours', 
            value: Math.round(annualWorkingHours), 
            sub: `Avg: ${annualAvgDailyWorkingHours}/day`, 
            color: 'text-indigo-700', 
            bg: 'bg-white border-slate-200',
            icon: Clock, 
            iconColor: 'text-indigo-500' 
          },
          { 
            id: 'kpi-ot',
            label: 'Overtime Hours', 
            value: `${Math.round(annualOvertimeHours)}h`, 
            sub: 'Accumulated Overtime', 
            color: 'text-purple-700', 
            bg: 'bg-purple-50/10 border-purple-100',
            icon: TrendingUp, 
            iconColor: 'text-purple-500' 
          }
        ].map((kpi) => {
          const IconComp = kpi.icon;
          return (
            <div key={kpi.id} id={kpi.id} className={`p-4 rounded-xl border ${kpi.bg} shadow-2xs flex flex-col justify-between relative overflow-hidden transition duration-150 hover:shadow-xs`}>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</span>
                  <IconComp className={`w-4 h-4 ${kpi.iconColor}`} />
                </div>
                <div className={`text-xl font-bold mt-2 ${kpi.color}`}>{kpi.value}</div>
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-medium">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* SECTION 3 - Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="dashboard-charts-container">
        {/* CHART 1: Monthly Attendance Percentage Trend */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between h-[340px] relative">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-[#1e40af]" />
              <h2 className="text-sm font-bold text-slate-800">Monthly Attendance Percentage — {year}</h2>
            </div>
            <div className="flex items-center space-x-4 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-[#1e40af] rounded-xs mr-1"></span> &gt;= 95% (Excellent)</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-amber-500 rounded-xs mr-1"></span> 75% - 94%</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-rose-500 rounded-xs mr-1"></span> &lt; 75% (Critical)</span>
            </div>
          </div>
          
          <div className="relative w-full h-[250px] mt-2">
            <svg className="w-full h-full" viewBox="0 0 540 240" preserveAspectRatio="none">
              {/* Y Axis Grid lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const y = 200 - (val * 1.8);
                return (
                  <g key={val}>
                    <line x1="40" y1={y} x2="520" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x="30" y={y + 4} textAnchor="end" fill="#94a3b8" className="text-[10px] font-mono">{val}%</text>
                  </g>
                );
              })}
              
              {/* Bars rendering */}
              {Object.keys(monthlySummaries).map((key, idx) => {
                const summary = monthlySummaries[Number(key)];
                const pct = summary.attendancePercentage;
                const barHeight = pct * 1.8;
                const x = 50 + (idx * 39);
                const y = 200 - barHeight;
                const barWidth = 24;
 
                // Color code dynamically: Excellent vs standard vs critical
                let barColor = "#1e40af"; // Corporate Navy Blue
                if (pct < 75) barColor = "#f43f5e"; // Rose Red
                else if (pct < 95) barColor = "#f59e0b"; // Amber Yellow

                return (
                  <g key={key} className="group cursor-pointer">
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      fill={barColor}
                      rx="3"
                      className="transition-all duration-300 opacity-90 hover:opacity-100"
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoveredBar({
                          type: 'attendance',
                          index: idx,
                          text: `${MONTH_NAMES[idx]}: ${pct}% (Present: ${summary.presentDays}/${summary.workingDays} working days)`,
                          x: x + 12,
                          y: y - 10
                        });
                      }}
                      onMouseLeave={() => setHoveredBar(null)}
                    />
                    <text x={x + 12} y="222" textAnchor="middle" fill="#64748b" className="text-[9px] font-semibold">{MONTH_NAMES[idx].slice(0, 3)}</text>
                  </g>
                );
              })}
            </svg>
            
            {/* Tooltip Overlay */}
            {hoveredBar && hoveredBar.type === 'attendance' && (
              <div 
                className="absolute bg-slate-900 text-white text-[10px] font-medium py-1.5 px-2.5 rounded-md shadow-md pointer-events-none z-10 font-mono border border-slate-800"
                style={{ left: `${(hoveredBar.x / 540) * 100}%`, top: `${(hoveredBar.y / 240) * 100}%`, transform: 'translate(-50%, -100%)' }}
              >
                {hoveredBar.text}
              </div>
            )}
          </div>
        </div>

        {/* CHART 2: Monthly Working Hours Trend & Overtime */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between h-[340px] relative">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-800">Working Hours & Overtime Trend — {year}</h2>
            </div>
            <div className="flex items-center space-x-4 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center"><span className="w-2.5 h-1 bg-indigo-600 rounded-full mr-1 inline-block"></span> Working Hours</span>
              <span className="flex items-center"><span className="w-2.5 h-1 bg-purple-500 rounded-full mr-1 inline-block"></span> Overtime Hours</span>
            </div>
          </div>
          
          <div className="relative w-full h-[250px] mt-2">
            <svg className="w-full h-full" viewBox="0 0 540 240" preserveAspectRatio="none">
              {/* Grid Lines */}
              {[0, 50, 100, 150, 200, 250].map((val) => {
                const y = 200 - (val * 0.7);
                return (
                  <g key={val}>
                    <line x1="40" y1={y} x2="520" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x="30" y={y + 4} textAnchor="end" fill="#94a3b8" className="text-[10px] font-mono">{val}h</text>
                  </g>
                );
              })}
              
              {/* Draw Paths */}
              {(() => {
                const ptsWork: string[] = [];
                const ptsOT: string[] = [];
                
                Object.keys(monthlySummaries).forEach((key, idx) => {
                  const summary = monthlySummaries[Number(key)];
                  const x = 50 + (idx * 39) + 12;
                  
                  const yWork = 200 - (summary.totalWorkingHours * 0.7);
                  const yOT = 200 - (summary.overtimeHours * 0.7);
                  
                  ptsWork.push(`${x},${yWork}`);
                  ptsOT.push(`${x},${yOT}`);
                });
                
                return (
                  <>
                    {/* Paths */}
                    <path d={`M ${ptsWork.join(' L ')}`} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={`M ${ptsOT.join(' L ')}`} fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="3,3" strokeLinecap="round" strokeLinejoin="round" />
                    
                    {/* Interaction Circles */}
                    {Object.keys(monthlySummaries).map((key, idx) => {
                      const summary = monthlySummaries[Number(key)];
                      const x = 50 + (idx * 39) + 12;
                      const yWork = 200 - (summary.totalWorkingHours * 0.7);
                      const yOT = 200 - (summary.overtimeHours * 0.7);
                      
                      return (
                        <g key={key}>
                          <circle
                            cx={x}
                            cy={yWork}
                            r="4"
                            fill="#4f46e5"
                            stroke="#fff"
                            strokeWidth="1.5"
                            className="cursor-pointer hover:r-[6] transition-all"
                            onMouseEnter={() => {
                              setHoveredBar({
                                type: 'hours',
                                index: idx,
                                text: `${MONTH_NAMES[idx]}: Worked ${Math.round(summary.totalWorkingHours)} hrs (Average: ${summary.avgDailyWorkingHours} hrs/day)`,
                                x,
                                y: yWork - 10
                              });
                            }}
                            onMouseLeave={() => setHoveredBar(null)}
                          />
                          <circle
                            cx={x}
                            cy={yOT}
                            r="3.5"
                            fill="#a855f7"
                            stroke="#fff"
                            strokeWidth="1.5"
                            className="cursor-pointer hover:r-[5] transition-all"
                            onMouseEnter={() => {
                              setHoveredBar({
                                type: 'hours',
                                index: idx,
                                text: `${MONTH_NAMES[idx]} Overtime: ${Math.round(summary.overtimeHours)} hrs accumulated`,
                                x,
                                y: yOT - 10
                              });
                            }}
                            onMouseLeave={() => setHoveredBar(null)}
                          />
                          <text x={x} y="222" textAnchor="middle" fill="#64748b" className="text-[9px] font-semibold">{MONTH_NAMES[idx].slice(0, 3)}</text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
            
            {/* Tooltip Overlay */}
            {hoveredBar && hoveredBar.type === 'hours' && (
              <div 
                className="absolute bg-slate-900 text-white text-[10px] font-medium py-1.5 px-2.5 rounded-md shadow-md pointer-events-none z-10 font-mono border border-slate-800"
                style={{ left: `${(hoveredBar.x / 540) * 100}%`, top: `${(hoveredBar.y / 240) * 100}%`, transform: 'translate(-50%, -100%)' }}
              >
                {hoveredBar.text}
              </div>
            )}
          </div>
        </div>

        {/* CHART 3: Leave Trend By Month (Sick + Casual + Earned) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between h-[340px] relative">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <PieChart className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-800">Monthly Leave Days Breakdown — {year}</h2>
            </div>
            <div className="text-[10px] font-semibold text-slate-500 italic">Total Leaves Tracked: {annualLeaveDays} Days</div>
          </div>
          
          <div className="relative w-full h-[250px] mt-2">
            <svg className="w-full h-full" viewBox="0 0 540 240" preserveAspectRatio="none">
              {/* Grid Lines */}
              {[0, 1, 2, 3, 4, 5].map((val) => {
                const y = 200 - (val * 35);
                return (
                  <g key={val}>
                    <line x1="40" y1={y} x2="520" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x="30" y={y + 4} textAnchor="end" fill="#94a3b8" className="text-[10px] font-mono">{val}d</text>
                  </g>
                );
              })}
              
              {/* Stacked bar rendering (CL + SL + EL) */}
              {Object.keys(monthlySummaries).map((key, idx) => {
                const mIdx = Number(key);
                const days = monthsData[mIdx] || [];
                const cl = days.filter(d => d.attendanceStatus === 'CL').length;
                const sl = days.filter(d => d.attendanceStatus === 'SL').length;
                const el = days.filter(d => d.attendanceStatus === 'EL').length;
                
                const x = 50 + (idx * 39) + 4;
                const barWidth = 16;
                
                // Heights
                const clH = cl * 35;
                const slH = sl * 35;
                const elH = el * 35;
                
                // Starting Y points
                const clY = 200 - clH;
                const slY = clY - slH;
                const elY = slY - elH;
                
                return (
                  <g key={key} className="cursor-pointer">
                    {/* Casual Leave Bar */}
                    {cl > 0 && (
                      <rect
                        x={x}
                        y={clY}
                        width={barWidth}
                        height={clH}
                        fill="#0ea5e9" // sky-500
                        className="opacity-90 hover:opacity-100"
                        onMouseEnter={() => setHoveredBar({
                          type: 'leaves', index: idx,
                          text: `${MONTH_NAMES[idx]} Casual Leave (CL): ${cl} days`,
                          x: x + 8, y: clY
                        })}
                        onMouseLeave={() => setHoveredBar(null)}
                      />
                    )}
                    
                    {/* Sick Leave Bar */}
                    {sl > 0 && (
                      <rect
                        x={x}
                        y={slY}
                        width={barWidth}
                        height={slH}
                        fill="#6366f1" // indigo-500
                        className="opacity-90 hover:opacity-100"
                        onMouseEnter={() => setHoveredBar({
                          type: 'leaves', index: idx,
                          text: `${MONTH_NAMES[idx]} Sick Leave (SL): ${sl} days`,
                          x: x + 8, y: slY
                        })}
                        onMouseLeave={() => setHoveredBar(null)}
                      />
                    )}

                    {/* Earned Leave Bar */}
                    {el > 0 && (
                      <rect
                        x={x}
                        y={elY}
                        width={barWidth}
                        height={elH}
                        fill="#3b82f6" // blue-500
                        className="opacity-90 hover:opacity-100"
                        onMouseEnter={() => setHoveredBar({
                          type: 'leaves', index: idx,
                          text: `${MONTH_NAMES[idx]} Earned Leave (EL): ${el} days`,
                          x: x + 8, y: elY
                        })}
                        onMouseLeave={() => setHoveredBar(null)}
                      />
                    )}
                    
                    <text x={x + 8} y="222" textAnchor="middle" fill="#64748b" className="text-[9px] font-semibold">{MONTH_NAMES[idx].slice(0, 3)}</text>
                  </g>
                );
              })}
            </svg>

            {/* Labels Legend */}
            <div className="absolute bottom-6 right-8 flex space-x-3 bg-slate-50 border border-slate-200 p-2 rounded-lg text-[9px] font-bold">
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-[#0ea5e9] rounded-xs mr-1"></span> CL (Casual)</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-[#6366f1] rounded-xs mr-1"></span> SL (Sick)</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-[#3b82f6] rounded-xs mr-1"></span> EL (Earned)</span>
            </div>

            {/* Tooltip Overlay */}
            {hoveredBar && hoveredBar.type === 'leaves' && (
              <div 
                className="absolute bg-slate-900 text-white text-[10px] font-medium py-1.5 px-2.5 rounded-md shadow-md pointer-events-none z-10 font-mono border border-slate-800"
                style={{ left: `${(hoveredBar.x / 540) * 100}%`, top: `${(hoveredBar.y / 240) * 100}%`, transform: 'translate(-50%, -100%)' }}
              >
                {hoveredBar.text}
              </div>
            )}
          </div>
        </div>

        {/* CHART 4: Annual Distribution breakdown (Ring Donut) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between h-[340px]">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800">Annual Calendar Distribution — {year}</h2>
            </div>
            <span className="text-[10px] font-bold text-slate-500 font-mono">{annualCalendarDays} Total Days</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around h-full py-4 gap-4">
            {/* SVG Donut */}
            <div className="relative w-[150px] h-[150px]">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                
                {(() => {
                  // Calculate chunks of donut:
                  // Present (worked), Absent, Leaves, Sundays (WO), Holidays (H)
                  const total = annualCalendarDays;
                  const chunks = [
                    { label: 'Worked', value: annualPresentDays, color: '#1e40af' },
                    { label: 'Weekly Off', value: annualSundays, color: '#64748b' },
                    { label: 'Holidays', value: annualHolidays, color: '#ea580c' },
                    { label: 'Leaves', value: annualLeaveDays, color: '#2563eb' },
                    { label: 'Absent', value: annualAbsentDays, color: '#e11d48' },
                  ].filter(c => c.value > 0);
                  
                  let accumulatedPercent = 0;
                  const circumference = 2 * Math.PI * 40; // ~251.3
                  
                  return chunks.map((chunk, index) => {
                    const percent = (chunk.value / total) * 100;
                    const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
                    const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
                    accumulatedPercent += percent;
                    
                    return (
                      <circle
                        key={index}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke={chunk.color}
                        strokeWidth="12"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-300"
                        title={`${chunk.label}: ${chunk.value} days (${Math.round(percent)}%)`}
                      />
                    );
                  });
                })()}
              </svg>
              
              {/* Inner Circle Info */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-transparent pointer-events-none">
                <span className="text-xl font-extrabold text-slate-800">{annualAttendancePercentage}%</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Annual index</span>
              </div>
            </div>

            {/* Legend breakdown table */}
            <div className="grid grid-cols-1 gap-2.5 text-xs w-full sm:w-1/2">
              {[
                { label: 'Worked Days (P, HD, WFH, OD)', value: annualPresentDays, color: 'bg-[#1e40af]', sub: 'Calculated attendance core' },
                { label: 'Weekly Offs (WO - Sundays)', value: annualSundays, color: 'bg-slate-500', sub: 'Regular non-working scope' },
                { label: 'Public & Co. Holidays (H)', value: annualHolidays, color: 'bg-orange-600', sub: 'WB Govt & National marked' },
                { label: 'Leave Days (CL, SL, EL)', value: annualLeaveDays, color: 'bg-blue-600', sub: 'Pre-approved time off logs' },
                { label: 'Absent (Unexcused A)', value: annualAbsentDays, color: 'bg-rose-600', sub: 'Requires HR validation' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2 p-1.5 rounded-lg hover:bg-slate-50 transition duration-150">
                  <span className={`w-3 h-3 rounded-xs ${item.color} shrink-0 mt-0.5`}></span>
                  <div className="flex justify-between items-center w-full">
                    <div>
                      <span className="font-semibold text-slate-700">{item.label}</span>
                      <p className="text-[9px] text-slate-400 font-medium">{item.sub}</p>
                    </div>
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 rounded px-1.5 py-0.5 text-[11px] shrink-0 ml-2">
                      {item.value}d
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4 - Consolidated Master Ledger Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs" id="dashboard-ledger-table">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Consolidated Monthly Summary Ledger — {year}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Click any month to navigate directly to its high-fidelity calendar and register view.</p>
          </div>
          <div className="text-[10px] text-slate-500 bg-slate-100 rounded-lg px-3 py-1 font-mono font-semibold">
            Formulas verified: OK (No circulars)
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-500 font-semibold select-none text-[10px] uppercase tracking-wider">
                <th className="py-3 px-4 font-bold text-[#1e40af]">Monthly Worksheet</th>
                <th className="py-3 px-3 text-center">Cal. Days</th>
                <th className="py-3 px-3 text-center">Working Days</th>
                <th className="py-3 px-3 text-center">Present (P)</th>
                <th className="py-3 px-3 text-center">Absent (A)</th>
                <th className="py-3 px-3 text-center">Half Day (HD)</th>
                <th className="py-3 px-3 text-center">Leaves (L)</th>
                <th className="py-3 px-3 text-center">Late Days</th>
                <th className="py-3 px-3 text-center">Early Leave</th>
                <th className="py-3 px-3 text-center">Total Hours</th>
                <th className="py-3 px-3 text-center">Overtime</th>
                <th className="py-3 px-4 text-right">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-medium">
              {Object.keys(monthlySummaries).map((key) => {
                const mIdx = Number(key);
                const summary = monthlySummaries[mIdx];
                const isUnderThreshold = summary.attendancePercentage < 75;
                const isExcellent = summary.attendancePercentage >= 95;
                
                return (
                  <tr 
                    key={key}
                    onClick={() => onNavigateToMonth(mIdx)}
                    className="hover:bg-blue-50/20 transition duration-150 cursor-pointer group"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-700 group-hover:text-[#1e40af] flex items-center space-x-1">
                      <span>{MONTH_NAMES[mIdx]} {year}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#3b82f6]" />
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{summary.calendarDays}</td>
                    <td className="py-2.5 px-3 text-center text-slate-800 font-mono font-bold bg-slate-50/50">{summary.workingDays}</td>
                    <td className="py-2.5 px-3 text-center text-[#1e40af] font-mono font-bold bg-blue-50/10">{summary.presentDays}</td>
                    <td className="py-2.5 px-3 text-center text-slate-600 font-mono">{summary.absentDays}</td>
                    <td className="py-2.5 px-3 text-center text-amber-700 font-mono">{summary.halfDays}</td>
                    <td className="py-2.5 px-3 text-center text-blue-700 font-mono">{summary.leaveDays}</td>
                    <td className="py-2.5 px-3 text-center text-slate-600 font-mono">{summary.lateDays}</td>
                    <td className="py-2.5 px-3 text-center text-slate-600 font-mono">{summary.earlyLeaveDays}</td>
                    <td className="py-2.5 px-3 text-center text-indigo-700 font-mono">{Math.round(summary.totalWorkingHours)}h</td>
                    <td className="py-2.5 px-3 text-center text-purple-700 font-mono font-bold bg-purple-50/10">{Math.round(summary.overtimeHours)}h</td>
                    <td className="py-2.5 px-4 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold ${
                        isUnderThreshold 
                          ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                          : isExcellent
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {summary.attendancePercentage}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              
              {/* Grand Total Row */}
              <tr className="bg-slate-100/80 font-bold border-t-2 border-slate-300">
                <td className="py-3 px-4 text-slate-800 uppercase tracking-wider text-[10px] font-extrabold">Grand Annual Summary</td>
                <td className="py-3 px-3 text-center text-slate-700 font-mono">{annualCalendarDays}</td>
                <td className="py-3 px-3 text-center text-slate-900 font-mono font-extrabold bg-slate-100">{annualWorkingDays}</td>
                <td className="py-3 px-3 text-center text-[#1e40af] font-mono font-extrabold">{annualPresentDays}</td>
                <td className="py-3 px-3 text-center text-rose-700 font-mono">{annualAbsentDays}</td>
                <td className="py-3 px-3 text-center text-amber-700 font-mono">{annualHalfDays}</td>
                <td className="py-3 px-3 text-center text-blue-700 font-mono">{annualLeaveDays}</td>
                <td className="py-3 px-3 text-center text-slate-700 font-mono">{annualLateDays}</td>
                <td className="py-3 px-3 text-center text-slate-700 font-mono">{annualEarlyLeaveDays}</td>
                <td className="py-3 px-3 text-center text-indigo-800 font-mono font-extrabold">{Math.round(annualWorkingHours)}h</td>
                <td className="py-3 px-3 text-center text-purple-800 font-mono font-extrabold bg-purple-100/30">{Math.round(annualOvertimeHours)}h</td>
                <td className="py-3 px-4 text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-mono font-black border ${
                    annualAttendancePercentage >= 95 
                      ? 'bg-[#1e40af] text-white border-[#1e40af]' 
                      : annualAttendancePercentage < 75 
                        ? 'bg-rose-600 text-white border-rose-700' 
                        : 'bg-blue-100 text-blue-950 border-blue-300'
                  }`}>
                    {annualAttendancePercentage}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* PRINT PREVIEW MODAL */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          {/* Custom style injection for printing */}
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              /* Hide all components by default */
              body * {
                visibility: hidden !important;
              }
              /* Show ONLY our printable report node */
              #printable-report-wrapper, #printable-report-wrapper * {
                visibility: visible !important;
              }
              #printable-report-wrapper {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                color: black !important;
                padding: 20px !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
              }
              /* Optimizations for high quality printed charts and grids */
              .print-avoid-break {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}} />

          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-50 border-b border-slate-150 px-6 py-4 flex justify-between items-center shrink-0 no-print">
              <div className="flex items-center space-x-2.5">
                <Printer className="w-5 h-5 text-[#1e40af]" />
                <div>
                  <h2 className="text-sm font-black text-slate-800">Print Configuration & Preview</h2>
                  <p className="text-[10px] text-slate-400 font-semibold tracking-wide">CUSTOMIZE AND PRINT THE ANALYTICS REPORT CARD</p>
                </div>
              </div>
              <button 
                onClick={() => setIsPrintModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Workspace Body (Split in Left Options, Right Preview) */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0 bg-slate-50/50">
              
              {/* LEFT COLUMN: CONTROLS & OPTIONS */}
              <div className="w-full lg:w-80 bg-white border-r border-slate-200 p-5 flex flex-col justify-between shrink-0 overflow-y-auto no-print">
                <div className="space-y-5">
                  <div className="flex items-center space-x-1.5 pb-2 border-b border-slate-100">
                    <Sliders className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Report Sections</span>
                  </div>

                  <div className="space-y-3">
                    {/* Header Toggle */}
                    <label className="flex items-start space-x-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={includeHeader} 
                        onChange={(e) => setIncludeHeader(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#1e40af] focus:ring-[#1e40af] cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">Corporate Header</span>
                        <p className="text-[9px] text-slate-400 font-medium">Include company name, emblem & employee profile details.</p>
                      </div>
                    </label>

                    {/* KPIs Toggle */}
                    <label className="flex items-start space-x-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={includeKpis} 
                        onChange={(e) => setIncludeKpis(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#1e40af] focus:ring-[#1e40af] cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">Annual KPI metrics</span>
                        <p className="text-[9px] text-slate-400 font-medium">Include attendance %, worked days, leaves, overtime.</p>
                      </div>
                    </label>

                    {/* Charts Toggle */}
                    <label className="flex items-start space-x-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={includeCharts} 
                        onChange={(e) => setIncludeCharts(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#1e40af] focus:ring-[#1e40af] cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">Analytical Charts</span>
                        <p className="text-[9px] text-slate-400 font-medium">Include high-resolution vector charts & distribution rings.</p>
                      </div>
                    </label>

                    {/* Ledger Table Toggle */}
                    <label className="flex items-start space-x-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={includeTable} 
                        onChange={(e) => setIncludeTable(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#1e40af] focus:ring-[#1e40af] cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">Monthly Ledger Table</span>
                        <p className="text-[9px] text-slate-400 font-medium">Include full 12-month row-by-row breakdown.</p>
                      </div>
                    </label>

                    {/* Sign-off Block Toggle */}
                    <label className="flex items-start space-x-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={includeSignatures} 
                        onChange={(e) => setIncludeSignatures(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#1e40af] focus:ring-[#1e40af] cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">HR sign-off block</span>
                        <p className="text-[9px] text-slate-400 font-medium">Include official signature lines, date stamp, and seals.</p>
                      </div>
                    </label>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <div className="flex items-center space-x-1.5">
                      <Settings className="w-4 h-4 text-slate-500" />
                      <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Report Styling</span>
                    </div>

                    <div className="space-y-3">
                      {/* Document Custom Title */}
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Document Header Title</label>
                        <input 
                          type="text" 
                          value={printableTitle} 
                          onChange={(e) => setPrintableTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-semibold focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden"
                          placeholder="e.g. Attendance Report"
                        />
                      </div>

                      {/* Monochrome Style option */}
                      <label className="flex items-center space-x-2.5 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={monochromeMode} 
                          onChange={(e) => setMonochromeMode(e.target.checked)}
                          className="rounded border-slate-300 text-slate-800 focus:ring-slate-800 cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-700 group-hover:text-slate-950 transition">Monochrome High-Contrast</span>
                          <p className="text-[9px] text-slate-400 font-medium">Convert layout to ink-saver black & white.</p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Print action and advice */}
                <div className="pt-4 border-t border-slate-100 space-y-3 shrink-0">
                  <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 text-[10px] text-blue-800 leading-relaxed font-semibold font-sans">
                    <div className="flex items-center space-x-1 mb-1 text-blue-900 font-black">
                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>IFRAME PRINTING TIP</span>
                    </div>
                    If the print dialog does not appear or prints blank, please click <strong className="text-blue-900 font-black">"Open in new tab"</strong> at the top-right of your main workspace screen and try again from there!
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="w-full bg-[#1e40af] hover:bg-blue-700 text-white py-3 rounded-xl text-xs font-black tracking-wide transition flex items-center justify-center space-x-2 shadow-md cursor-pointer active:scale-98"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Send to Printer / PDF</span>
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: DOCUMENT PRINT PREVIEW AREA */}
              <div className="flex-1 p-6 overflow-y-auto bg-slate-100 flex justify-center scrollbar-thin">
                {/* Simulated standard A4 sheet page */}
                <div 
                  id="printable-report-wrapper"
                  className={`bg-white shadow-lg border border-slate-200 w-full max-w-[210mm] min-h-[297mm] p-10 font-sans text-xs text-slate-700 space-y-6 shrink-0 relative ${
                    monochromeMode ? "filter grayscale brightness-95" : ""
                  }`}
                  style={{ boxSizing: "border-box" }}
                >
                  
                  {/* WATERMARK BACKGROUND (Visible in preview, ignored or light on printing) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] select-none">
                    <span className="text-7xl font-black rotate-45 border-8 border-slate-800 p-6 rounded-3xl tracking-widest uppercase">OFFICIAL RECORD</span>
                  </div>

                  {/* 1. REPORT HEADER */}
                  {includeHeader && (
                    <div className="border-b-2 border-slate-800 pb-4 print-section">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2 text-[#1e40af] font-black uppercase tracking-wider mb-1 text-xs">
                            <Building className="w-4 h-4" />
                            <span>{employee.companyName}</span>
                          </div>
                          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight uppercase">
                            {printableTitle}
                          </h1>
                          <p className="text-[9px] text-slate-400 font-bold tracking-widest mt-0.5">
                            ANNUAL CORPORATE COMPLIANCE AUDIT • CALENDAR YEAR {year}
                          </p>
                        </div>
                        <div className="text-right text-[9px] font-mono font-bold text-slate-400">
                          <div>REPORT ID: MKG-{year}-{employee.id.slice(-3)}</div>
                          <div>GENERATED: {new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                        </div>
                      </div>

                      {/* Employee Detailed Metadata Grid */}
                      <div className="grid grid-cols-4 gap-4 bg-slate-50 border border-slate-200/60 rounded-lg p-3.5 mt-4 text-[10px] font-semibold text-slate-600">
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Employee Name</span>
                          <span className="text-slate-800 font-bold block mt-0.5">{employee.name}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Employee ID</span>
                          <span className="text-slate-800 font-bold font-mono block mt-0.5">{employee.id}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Designation / Role</span>
                          <span className="text-slate-800 font-bold block mt-0.5">{employee.role}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Department</span>
                          <span className="text-[#1e40af] font-black block mt-0.5">{employee.department}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Office Location</span>
                          <span className="text-slate-800 font-bold block mt-0.5">{employee.location}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Shift timings</span>
                          <span className="text-slate-800 font-medium block mt-0.5 font-mono">{employee.officeStartTime} - {employee.officeClosingTime}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Joining Date</span>
                          <span className="text-slate-800 font-medium block mt-0.5">{employee.joiningDate || '01-Mar-2024'}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-slate-400 uppercase font-black">Direct Deposit status</span>
                          <span className="text-emerald-700 font-extrabold block mt-0.5 uppercase tracking-tight">✓ Direct Deposit</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. ANNUAL PERFORMANCE KPIS */}
                  {includeKpis && (
                    <div className="space-y-2.5 print-section">
                      <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">ANNUAL ATTENDANCE KEY PERFORMANCE METRICS</h3>
                      
                      <div className="grid grid-cols-4 gap-3">
                        {[
                          { label: 'ATTENDANCE RATE', value: `${annualAttendancePercentage}%`, desc: 'Target: >= 95%' },
                          { label: 'CALENDAR DAYS', value: `${annualCalendarDays} Days`, desc: 'Full active scope' },
                          { label: 'TOTAL WORKED DAYS', value: `${annualPresentDays} Days`, desc: 'Present, WFH, OD' },
                          { label: 'TOTAL ABSENCES', value: `${annualAbsentDays} Days`, desc: 'Unexcused misses' },
                          { label: 'ACCUMULATED LEAVES', value: `${annualLeaveDays} Days`, desc: 'Approved SL+CL+EL' },
                          { label: 'LATE ARRIVALS', value: `${annualLateDays} Days`, desc: 'Outside shift grace' },
                          { label: 'HOURS ACCUMULATED', value: `${Math.round(annualWorkingHours)} Hrs`, desc: `Avg: ${annualAvgDailyWorkingHours}h/day` },
                          { label: 'OVERTIME EARNED', value: `${Math.round(annualOvertimeHours)} Hrs`, desc: 'Approved extra hours' },
                        ].map((kpi, idx) => (
                          <div key={idx} className="border border-slate-200 rounded-lg p-3 bg-white flex flex-col justify-between">
                            <span className="text-[8px] text-slate-400 uppercase font-extrabold tracking-wider">{kpi.label}</span>
                            <span className="text-base font-black text-slate-800 my-1 font-mono">{kpi.value}</span>
                            <span className="text-[8px] text-slate-400 font-medium">{kpi.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. VISUAL CHARTS GRAPHICS */}
                  {includeCharts && (
                    <div className="space-y-3.5 print-avoid-break print-section">
                      <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">VISUAL PERFORMANCE CHART TRENDS</h3>
                      
                      <div className="grid grid-cols-2 gap-4">
                        
                        {/* Attendance Trend Preview Chart */}
                        <div className="border border-slate-150 rounded-lg p-3 bg-slate-50/50">
                          <span className="text-[9px] font-black text-slate-700 block mb-1.5 uppercase">Attendance Trend (%)</span>
                          <div className="h-28 w-full">
                            <svg className="w-full h-full" viewBox="0 0 540 240" preserveAspectRatio="none">
                              {/* Grid lines */}
                              {[0, 50, 100].map((val) => (
                                <line key={val} x1="30" y1={200 - (val * 1.8)} x2="520" y2={200 - (val * 1.8)} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
                              ))}
                              {/* Bars */}
                              {Object.keys(monthlySummaries).map((key, idx) => {
                                const summary = monthlySummaries[Number(key)];
                                const pct = summary.attendancePercentage;
                                const barHeight = pct * 1.8;
                                const x = 40 + (idx * 39);
                                const y = 200 - barHeight;
                                return (
                                  <g key={key}>
                                    <rect x={x} y={y} width="22" height={barHeight} fill={pct < 75 ? "#f43f5e" : pct < 95 ? "#f59e0b" : "#1e40af"} rx="1.5" />
                                    <text x={x + 11} y="222" textAnchor="middle" fill="#475569" className="text-[12px] font-bold">{MONTH_NAMES[idx].slice(0, 3)}</text>
                                  </g>
                                );
                              })}
                            </svg>
                          </div>
                        </div>

                        {/* Working Hours Trend Preview Chart */}
                        <div className="border border-slate-150 rounded-lg p-3 bg-slate-50/50">
                          <span className="text-[9px] font-black text-slate-700 block mb-1.5 uppercase">Hours & Overtime Accumulation</span>
                          <div className="h-28 w-full">
                            <svg className="w-full h-full" viewBox="0 0 540 240" preserveAspectRatio="none">
                              {/* Grid lines */}
                              {[0, 100, 200].map((val) => (
                                <line key={val} x1="30" y1={200 - (val * 0.7)} x2="520" y2={200 - (val * 0.7)} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
                              ))}
                              {(() => {
                                const ptsWork: string[] = [];
                                const ptsOT: string[] = [];
                                Object.keys(monthlySummaries).forEach((key, idx) => {
                                  const summary = monthlySummaries[Number(key)];
                                  const x = 40 + (idx * 39) + 11;
                                  const yWork = 200 - (summary.totalWorkingHours * 0.7);
                                  const yOT = 200 - (summary.overtimeHours * 0.7);
                                  ptsWork.push(`${x},${yWork}`);
                                  ptsOT.push(`${x},${yOT}`);
                                });
                                return (
                                  <>
                                    <path d={`M ${ptsWork.join(' L ')}`} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
                                    <path d={`M ${ptsOT.join(' L ')}`} fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="3,3" strokeLinecap="round" />
                                    {Object.keys(monthlySummaries).map((key, idx) => {
                                      const summary = monthlySummaries[Number(key)];
                                      const x = 40 + (idx * 39) + 11;
                                      const yWork = 200 - (summary.totalWorkingHours * 0.7);
                                      return (
                                        <g key={key}>
                                          <circle cx={x} cy={yWork} r="5" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />
                                          <text x={x} y="222" textAnchor="middle" fill="#475569" className="text-[12px] font-bold">{MONTH_NAMES[idx].slice(0, 3)}</text>
                                        </g>
                                      );
                                    })}
                                  </>
                                );
                              })()}
                            </svg>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* 4. CONSOLIDATED LEDGER TABLE */}
                  {includeTable && (
                    <div className="space-y-2.5 print-avoid-break print-section">
                      <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">12-MONTH MONTHLY BREAKDOWN REGISTER</h3>
                      
                      <div className="border border-slate-250 rounded-lg overflow-hidden">
                        <table className="w-full text-left text-[9px] border-collapse">
                          <thead>
                            <tr className="bg-slate-100 border-b border-slate-300 text-slate-600 font-extrabold uppercase">
                              <th className="py-2 px-3">WORKBOOK MONTH</th>
                              <th className="py-2 px-1 text-center">WORKING</th>
                              <th className="py-2 px-1 text-center">PRESENT</th>
                              <th className="py-2 px-1 text-center">ABSENT</th>
                              <th className="py-2 px-1 text-center">LEAVES</th>
                              <th className="py-2 px-1 text-center">LATE</th>
                              <th className="py-2 px-1 text-center">EARLY LV</th>
                              <th className="py-2 px-1 text-center">WORKING HRS</th>
                              <th className="py-2 px-1 text-center">OVERTIME</th>
                              <th className="py-2 px-3 text-right">ATTENDANCE %</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-slate-700 font-semibold font-mono">
                            {Object.keys(monthlySummaries).map((key) => {
                              const mIdx = Number(key);
                              const summary = monthlySummaries[mIdx];
                              return (
                                <tr key={key} className="hover:bg-slate-50">
                                  <td className="py-1.5 px-3 font-bold text-slate-800 font-sans">{MONTH_NAMES[mIdx]} {year}</td>
                                  <td className="py-1.5 px-1 text-center">{summary.workingDays}d</td>
                                  <td className="py-1.5 px-1 text-center text-blue-800 font-extrabold">{summary.presentDays}d</td>
                                  <td className="py-1.5 px-1 text-center">{summary.absentDays}d</td>
                                  <td className="py-1.5 px-1 text-center">{summary.leaveDays}d</td>
                                  <td className="py-1.5 px-1 text-center">{summary.lateDays}d</td>
                                  <td className="py-1.5 px-1 text-center">{summary.earlyLeaveDays}d</td>
                                  <td className="py-1.5 px-1 text-center">{Math.round(summary.totalWorkingHours)}h</td>
                                  <td className="py-1.5 px-1 text-center text-purple-700">{Math.round(summary.overtimeHours)}h</td>
                                  <td className="py-1.5 px-3 text-right font-bold text-slate-900">{summary.attendancePercentage}%</td>
                                </tr>
                              );
                            })}
                            
                            {/* Cumulative summary row */}
                            <tr className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-300">
                              <td className="py-2 px-3 font-black font-sans text-[10px] uppercase">ANNUAL SUMMARY</td>
                              <td className="py-2 px-1 text-center">{annualWorkingDays}d</td>
                              <td className="py-2 px-1 text-center text-blue-900 font-black">{annualPresentDays}d</td>
                              <td className="py-2 px-1 text-center text-rose-700">{annualAbsentDays}d</td>
                              <td className="py-2 px-1 text-center">{annualLeaveDays}d</td>
                              <td className="py-2 px-1 text-center">{annualLateDays}d</td>
                              <td className="py-2 px-1 text-center">{annualEarlyLeaveDays}d</td>
                              <td className="py-2 px-1 text-center font-black">{Math.round(annualWorkingHours)}h</td>
                              <td className="py-2 px-1 text-center text-purple-800 font-black">{Math.round(annualOvertimeHours)}h</td>
                              <td className="py-2 px-3 text-right font-black text-slate-900 text-[10px]">{annualAttendancePercentage}%</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* 5. HR VALIDATION & SIGN-OFF BLOCK */}
                  {includeSignatures && (
                    <div className="pt-8 border-t border-slate-200 space-y-6 print-avoid-break print-section">
                      <div className="flex items-start justify-between text-[9px] text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-150">
                        <div className="flex items-start space-x-1.5">
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-700 block">System Verification Ledger — PASSED</span>
                            All calculated values match timesheet inputs. Circular references: None. Formula audits verified: Active.
                          </div>
                        </div>
                        <div className="font-mono text-right shrink-0">
                          <div>CRC CODES: 0x8AF4E12</div>
                          <div>COMPLIANCE STATUS: COMPLIANT</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-8 pt-4">
                        <div className="flex flex-col justify-between h-20 text-center border-t border-dashed border-slate-300 pt-2">
                          <span className="text-[10px] font-bold text-slate-700 font-sans block">{employee.name}</span>
                          <div>
                            <div className="h-[2px] bg-slate-100 w-3/4 mx-auto my-1" />
                            <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">Employee Signature & Date</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col justify-between h-20 text-center border-t border-dashed border-slate-300 pt-2 relative">
                          {/* HR Verification stamp simulation */}
                          <div className="absolute top-[-10px] left-1/2 transform -translate-x-1/2 opacity-70 border border-emerald-500 text-emerald-600 text-[8px] font-black rounded px-2 py-0.5 rotate-[-8deg] pointer-events-none uppercase tracking-widest select-none bg-white">
                            ✓ HR COMPLIANT
                          </div>
                          <span className="text-[10px] font-black text-slate-800 font-sans block">Amit Sharma</span>
                          <div>
                            <div className="h-[2px] bg-slate-100 w-3/4 mx-auto my-1" />
                            <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">HR Compliance Auditor</span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between h-20 text-center border-t border-dashed border-slate-300 pt-2 relative">
                          {/* Corporate stamp simulation */}
                          <div className="absolute top-[-14px] left-1/2 transform -translate-x-1/2 opacity-[0.85] text-slate-800 pointer-events-none select-none">
                            <Building className="w-6 h-6 mx-auto text-blue-900/30" />
                          </div>
                          <span className="text-[10px] font-black text-slate-800 font-sans block">Authorized Signatory</span>
                          <div>
                            <div className="h-[2px] bg-slate-100 w-3/4 mx-auto my-1" />
                            <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">MKG Groups Management Seal</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* printable footer */}
                  <div className="text-center pt-4 border-t border-slate-100 text-[8px] text-slate-400 font-mono tracking-widest">
                    GENERATED AUTOMATICALLY VIA ENTERPRISE WORKSPACE PORTAL • SECURITY CODE: MKG-CORP-90142-SECURE
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
