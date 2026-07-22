/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, Clock, Award, Briefcase, MapPin, 
  ChevronDown, HelpCircle, Save, Info, AlertCircle, Edit, RefreshCw, FileText
} from 'lucide-react';
import { DayRecord, EmployeeInfo, AttendanceCode } from '../types';
import { 
  calculateMonthlySummary, ATTENDANCE_STATUS_OPTIONS, 
  getStatusColorClass, MONTH_NAMES, DAY_NAMES, recalculateDayStats,
  getHolidaysForYear
} from '../utils/calendar';

interface MonthSheetViewProps {
  monthIndex: number;
  employee: EmployeeInfo;
  days: DayRecord[];
  onUpdateDays: (updatedDays: DayRecord[]) => void;
  selectedYear?: number;
  holidayType?: 'wb' | 'armg';
}

export default function MonthSheetView({
  monthIndex,
  employee,
  days,
  onUpdateDays,
  selectedYear,
  holidayType = 'armg'
}: MonthSheetViewProps) {
  const [activeCellEdit, setActiveCellEdit] = useState<number | null>(null); // dateNumber of cell opening popup

  const summary = calculateMonthlySummary(days);

  // Update a single day's fields and trigger parent state update
  const handleUpdateDayField = (dateNumber: number, fields: Partial<DayRecord>) => {
    const updatedDays = days.map(d => {
      if (d.dateNumber === dateNumber) {
        const merged = { ...d, ...fields };
        // If status was changed to something non-worked (like CL, WO, H), clear times
        const isWorked = ['P', 'HD', 'WFH', 'OD'].includes(merged.attendanceStatus);
        if (!isWorked && fields.attendanceStatus !== undefined) {
          merged.inTime = '';
          merged.outTime = '';
          merged.breakTime = '';
        } else if (isWorked && fields.attendanceStatus !== undefined && !merged.inTime) {
          // If changed back to a worked status from non-worked, set defaults
          merged.inTime = employee.officeStartTime;
          merged.outTime = employee.officeClosingTime;
          merged.breakTime = '01:00';
        }
        
        // Recalculate working hours, overtime, lates, early leaves
        return recalculateDayStats(merged, employee);
      }
      return d;
    });
    onUpdateDays(updatedDays);
  };

  // Grid wall calendar construction
  const year = selectedYear || 2026;
  const firstDayDate = new Date(year, monthIndex, 1);
  const rawFirstJsDay = firstDayDate.getDay(); // 0 is Sunday, 1 is Monday ...
  
  // Align Monday = 0, Tuesday = 1, ... Sunday = 6
  const startOffset = rawFirstJsDay === 0 ? 6 : rawFirstJsDay - 1;
  const daysInMonth = days.length;

  const calendarGridCells: ({ type: 'empty' } | { type: 'day'; day: DayRecord })[] = [];
  
  // 1. Padding start
  for (let i = 0; i < startOffset; i++) {
    calendarGridCells.push({ type: 'empty' });
  }
  
  // 2. Day records
  days.forEach(d => {
    calendarGridCells.push({ type: 'day', day: d });
  });
  
  // 3. Padding end (to fill 7 column rows completely)
  const totalSlotsNeeded = Math.ceil(calendarGridCells.length / 7) * 7;
  const endOffset = totalSlotsNeeded - calendarGridCells.length;
  for (let i = 0; i < endOffset; i++) {
    calendarGridCells.push({ type: 'empty' });
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 font-sans bg-slate-50/50" id="month-sheet-view">
      
      {/* SECTION 1 – Employee Information (At top, professional info cards) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4" id="employee-info-panel">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center space-x-3.5">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Company Registered</div>
            <div className="text-sm font-bold text-slate-800 truncate max-w-[170px]">{employee.companyName}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center space-x-3.5">
          <div className="p-3 rounded-lg bg-blue-50 text-blue-700 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Employee Employee</div>
            <div className="text-sm font-bold text-slate-800">{employee.name}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center space-x-3.5">
          <div className="p-3 rounded-lg bg-indigo-50 text-indigo-700 shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Work Location</div>
            <div className="text-sm font-bold text-slate-800">{employee.location}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center space-x-3.5">
          <div className="p-3 rounded-lg bg-orange-50 text-orange-700 shrink-0">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Reporting Month</div>
            <div className="text-sm font-bold text-slate-800">{MONTH_NAMES[monthIndex]}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-2xs flex items-center space-x-3.5">
          <div className="p-3 rounded-lg bg-purple-50 text-purple-700 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fiscal Year Scope</div>
            <div className="text-sm font-bold text-slate-800">{year} Calendar Year</div>
          </div>
        </div>
      </div>

      {/* SECTION 2 – Attendance Summary (Below info, automatic summary calculations) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs" id="month-attendance-summary">
        <div className="border-b border-slate-100 pb-3 mb-4 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Attendance Summary KPIs</h3>
          <span className="text-[10px] font-semibold bg-blue-50 text-blue-800 rounded px-2.5 py-0.5">Automated Calculations</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-3">
          {/* Card: Calendar Days */}
          <div className="bg-slate-50 border border-slate-200/50 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Calendar Days</div>
            <div className="text-lg font-extrabold text-slate-700 mt-1 font-mono">{summary.calendarDays}</div>
            <div className="text-[8px] text-slate-400 mt-0.5 font-semibold">Days in Month</div>
          </div>
          
          {/* Card: Sundays */}
          <div className="bg-slate-50 border border-slate-200/50 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Sundays</div>
            <div className="text-lg font-extrabold text-slate-500 mt-1 font-mono">{summary.sundays}</div>
            <div className="text-[8px] text-slate-400 mt-0.5 font-semibold">Weekly Offs</div>
          </div>

          {/* Card: Holidays */}
          <div className="bg-orange-50/25 border border-orange-100 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-orange-600 uppercase tracking-wide">Holidays</div>
            <div className="text-lg font-extrabold text-orange-700 mt-1 font-mono">{summary.publicHolidays + summary.companyHolidays}</div>
            <div className="text-[8px] text-orange-400 mt-0.5 font-semibold">Govt + National</div>
          </div>

          {/* Card: Working Days */}
          <div className="bg-slate-50 border border-slate-200/50 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Working Days</div>
            <div className="text-lg font-extrabold text-slate-800 mt-1 font-mono">{summary.workingDays}</div>
            <div className="text-[8px] text-slate-400 mt-0.5 font-semibold">Excl. WO / H</div>
          </div>

          {/* Card: Worked Days (Present) */}
          <div className="bg-blue-50/25 border border-blue-100 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-[#1e40af] uppercase tracking-wide">Present Days</div>
            <div className="text-lg font-extrabold text-[#1e40af] mt-1 font-mono">{summary.presentDays}</div>
            <div className="text-[8px] text-[#3b82f6] mt-0.5 font-semibold">P+HD+WFH+OD</div>
          </div>

          {/* Card: Absent Days */}
          <div className="bg-rose-50/25 border border-rose-100 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-rose-500 uppercase tracking-wide">Absent Days</div>
            <div className="text-lg font-extrabold text-rose-700 mt-1 font-mono">{summary.absentDays}</div>
            <div className="text-[8px] text-rose-400 mt-0.5 font-semibold">Unexcused A</div>
          </div>

          {/* Card: Half Days */}
          <div className="bg-amber-50/25 border border-amber-100 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-amber-600 uppercase tracking-wide">Half Days</div>
            <div className="text-lg font-extrabold text-amber-700 mt-1 font-mono">{summary.halfDays}</div>
            <div className="text-[8px] text-amber-400 mt-0.5 font-semibold">Yields 0.5 Day</div>
          </div>

          {/* Card: Leave Days */}
          <div className="bg-blue-50/25 border border-blue-100 p-3 rounded-lg text-center">
            <div className="text-[9px] font-bold text-blue-600 uppercase tracking-wide">Leaves Used</div>
            <div className="text-lg font-extrabold text-blue-700 mt-1 font-mono">{summary.leaveDays}</div>
            <div className="text-[8px] text-blue-400 mt-0.5 font-semibold">CL + SL + EL</div>
          </div>

          {/* Card: Attendance % */}
          <div className="bg-[#1e40af] border border-[#1c3d97] p-3 rounded-lg text-center text-white col-span-2 lg:col-span-1">
            <div className="text-[9px] font-bold text-blue-100 uppercase tracking-wide">Attendance %</div>
            <div className="text-lg font-black mt-1 font-mono">{summary.attendancePercentage}%</div>
            <div className="text-[8px] text-blue-200 mt-0.5 font-semibold truncate">Target: &gt;=95%</div>
          </div>
        </div>

        {/* Extended Stats Row (Hours, OT, WFH, OD, Late, Early Leave) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 mt-4 pt-4 border-t border-slate-150 text-xs">
          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-150">
            <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></div>
            <div>
              <span className="text-slate-400 text-[10px] block font-semibold uppercase">WFH Days</span>
              <span className="font-bold text-slate-800 font-mono">{summary.wfhDays} days</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-150">
            <div className="w-2 h-2 rounded-full bg-amber-800 shrink-0"></div>
            <div>
              <span className="text-slate-400 text-[10px] block font-semibold uppercase">On Duty (OD)</span>
              <span className="font-bold text-slate-800 font-mono">{summary.onDutyDays} days</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-pink-50/40 px-3 py-2 rounded-lg border border-pink-100">
            <div className="w-2 h-2 rounded-full bg-pink-500 shrink-0"></div>
            <div>
              <span className="text-pink-600 text-[10px] block font-semibold uppercase">Late Arrivals</span>
              <span className="font-bold text-pink-700 font-mono">{summary.lateDays} days</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-rose-50/40 px-3 py-2 rounded-lg border border-rose-100">
            <div className="w-2 h-2 rounded-full bg-rose-400 shrink-0"></div>
            <div>
              <span className="text-rose-600 text-[10px] block font-semibold uppercase">Early Leaves</span>
              <span className="font-bold text-rose-700 font-mono">{summary.earlyLeaveDays} days</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-150">
            <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></div>
            <div>
              <span className="text-slate-400 text-[10px] block font-semibold uppercase">Total Hours</span>
              <span className="font-bold text-slate-800 font-mono">{Math.round(summary.totalWorkingHours * 10) / 10}h</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-150">
            <div className="w-2 h-2 rounded-full bg-indigo-400 shrink-0"></div>
            <div>
              <span className="text-slate-400 text-[10px] block font-semibold uppercase">Avg Hrs / Day</span>
              <span className="font-bold text-slate-800 font-mono">{summary.avgDailyWorkingHours}h</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-purple-50/40 px-3 py-2 rounded-lg border border-purple-100 col-span-2 lg:col-span-1">
            <div className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></div>
            <div>
              <span className="text-purple-600 text-[10px] block font-semibold uppercase">Overtime</span>
              <span className="font-bold text-purple-700 font-mono">{Math.round(summary.overtimeHours * 10) / 10}h</span>
            </div>
          </div>
        </div>

        {/* Critical compliance alert warning if attendance is low */}
        {summary.attendancePercentage < 75 && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-start space-x-2 text-xs">
            <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Compliance Warning:</span> Monthly Attendance Percentage of <span className="font-mono font-bold">{summary.attendancePercentage}%</span> is below the company threshold of <span className="font-mono">75%</span>. Action may be required.
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Holiday List Banner */}
      <div className="bg-amber-50/25 border border-amber-200/60 rounded-xl p-4 shadow-3xs" id="month-holidays-banner">
        <div className="flex items-center space-x-2 border-b border-amber-100 pb-2.5 mb-3">
          <CalendarIcon className="w-4.5 h-4.5 text-amber-600 shrink-0" />
          <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            {holidayType === 'armg' ? '📅 M/S. A R M G & ASSOCIATES Holiday List' : '🏛️ West Bengal Govt & National Holidays'} — {MONTH_NAMES[monthIndex]} {year}
          </h4>
        </div>
        {(() => {
          const activeYearHolidays = getHolidaysForYear(year, holidayType);
          const currentMonthHolidays = Object.entries(activeYearHolidays)
            .filter(([dateStr]) => dateStr.startsWith(`${year}-${String(monthIndex + 1).padStart(2, '0')}-`))
            .map(([dateStr, details]) => {
              const dateNum = parseInt(dateStr.split('-')[2]);
              return {
                dateStr,
                dateNum,
                name: details.name,
                type: details.type,
              };
            })
            .sort((a, b) => a.dateNum - b.dateNum);

          if (currentMonthHolidays.length === 0) {
            return (
              <p className="text-xs text-slate-500 font-medium italic">
                No official West Bengal Govt or National public holidays scheduled for this month.
              </p>
            );
          }

          return (
            <div className="flex flex-wrap gap-2.5">
              {currentMonthHolidays.map(hol => {
                const dayObj = days.find(d => d.dateNumber === hol.dateNum);
                const dayOfWeek = dayObj ? dayObj.dayOfWeek : '';
                return (
                  <div 
                    key={hol.dateStr}
                    className="flex items-center space-x-2 bg-white border border-amber-200/50 hover:border-amber-300 rounded-lg px-3 py-1.5 shadow-3xs transition"
                  >
                    <span className="text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded font-mono">
                      {hol.dateNum}
                    </span>
                    <div className="text-left">
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5 leading-tight">
                        {hol.name}
                      </div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <span>{dayOfWeek}</span> • 
                        <span className={hol.type === 'National' ? 'text-red-500' : hol.type === 'State' ? 'text-emerald-600 font-semibold' : 'text-blue-500'}>
                          {hol.type} Holiday
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* SECTION 3 – Monthly Calendar (Wall calendar layout) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs" id="month-wall-calendar-section">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-4.5 h-4.5 text-[#1e40af]" />
            <h3 className="text-sm font-bold text-slate-800">
              Interactive Attendance Calendar — {MONTH_NAMES[monthIndex]} {year}
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            💡 Click the large <span className="font-extrabold text-slate-700">Code Box</span> in any card to update daily status. Edit Remarks directly in the input field.
          </p>
        </div>

        {/* 7-Column Day Header */}
        <div className="grid grid-cols-7 bg-slate-100 border-b border-slate-200 divide-x divide-slate-200 font-bold text-center text-xs text-slate-600 select-none py-2.5">
          {DAY_NAMES.map(name => (
            <div key={name} className="uppercase tracking-wider font-extrabold text-[10px]">
              {name}
            </div>
          ))}
        </div>

        {/* Grid Slots */}
        <div className="grid grid-cols-7 bg-slate-100 gap-[1px] relative">
          {calendarGridCells.map((cell, idx) => {
            if (cell.type === 'empty') {
              return (
                <div 
                  key={`empty-${idx}`} 
                  className="bg-slate-100/50 min-h-[120px] p-2 border-b border-r border-slate-100/30"
                />
              );
            }

            const day = cell.day;
            const statusColor = getStatusColorClass(day.attendanceStatus);
            const isLate = day.isLate;
            const isEarly = day.isEarlyLeave;
            
            return (
              <div 
                key={day.dateString} 
                className="bg-white min-h-[135px] p-2 flex flex-col justify-between border-b border-r border-slate-200 relative group hover:bg-slate-50/50 transition duration-150"
                id={`calendar-date-${day.dateNumber}`}
              >
                {/* Day Header Inside Box */}
                <div className="flex items-start justify-between">
                  <span className={`text-base font-black ${
                    day.isSunday ? 'text-red-500' : 'text-slate-800'
                  }`}>
                    {day.dateNumber}
                  </span>
                  
                  {/* Holiday / Sunday / Delay indicator labels */}
                  <div className="flex flex-col items-end space-y-0.5 max-w-[80%]">
                    {day.isHoliday && (
                      <span className="text-[8px] bg-orange-100 text-orange-800 border border-orange-200 rounded px-1.5 py-0.5 text-right font-bold truncate block max-w-full" title={day.holidayName}>
                        {day.holidayName}
                      </span>
                    )}
                    {day.isSunday && !day.isHoliday && (
                      <span className="text-[8px] bg-slate-100 text-slate-500 border border-slate-200 rounded px-1.5 py-0.5 text-right font-bold block">
                        Weekly Off
                      </span>
                    )}
                    {isLate && (
                      <span className="text-[8px] bg-pink-100 text-pink-700 border border-pink-200 rounded px-1.5 py-0.5 font-bold animate-pulse">
                        Late Arrival
                      </span>
                    )}
                    {isEarly && (
                      <span className="text-[8px] bg-rose-100 text-rose-700 border border-rose-200 rounded px-1.5 py-0.5 font-bold">
                        Early Leave
                      </span>
                    )}
                  </div>
                </div>

                {/* Interactive Attendance Code Trigger Block */}
                <div className="my-2 relative">
                  <button
                    onClick={() => setActiveCellEdit(activeCellEdit === day.dateNumber ? null : day.dateNumber)}
                    className={`w-full py-2.5 px-2 rounded-lg border text-xs font-black tracking-wide shadow-3xs cursor-pointer flex items-center justify-between transition-all duration-150 ${statusColor} ${
                      activeCellEdit === day.dateNumber ? 'ring-2 ring-[#1e40af] border-transparent shadow-md scale-[1.02]' : ''
                    }`}
                    title="Click to select attendance code"
                    id={`calendar-status-trigger-${day.dateNumber}`}
                  >
                    <span className="text-center font-black text-sm uppercase leading-none">{day.attendanceStatus}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-65 shrink-0" />
                  </button>

                  {/* Absolute Popup for selecting attendance status */}
                  {activeCellEdit === day.dateNumber && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setActiveCellEdit(null)}
                      />
                      <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-lg shadow-xl py-1.5 z-50 max-h-[180px] overflow-y-auto scrollbar-thin text-left">
                        <div className="text-[9px] font-bold text-slate-400 uppercase px-2.5 pb-1 mb-1 border-b border-slate-100">
                          Data Validation Code
                        </div>
                        {ATTENDANCE_STATUS_OPTIONS.map(opt => (
                          <button
                            key={opt.code}
                            onClick={() => {
                              handleUpdateDayField(day.dateNumber, { attendanceStatus: opt.code as AttendanceCode });
                              setActiveCellEdit(null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 text-[11px] hover:bg-slate-50 flex items-center justify-between font-medium cursor-pointer transition-colors"
                          >
                            <span className="text-slate-700">{opt.label}</span>
                            <span className={`text-[10px] font-extrabold ${opt.textClass}`}>
                              {opt.code}
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Remarks Direct Entry Field */}
                <div className="w-full mt-1">
                  <input
                    type="text"
                    value={day.remarks}
                    onChange={(e) => handleUpdateDayField(day.dateNumber, { remarks: e.target.value })}
                    placeholder="Enter Remarks..."
                    className="w-full bg-slate-50/50 hover:bg-slate-50 border border-transparent hover:border-slate-200 focus:border-slate-300 focus:bg-white text-[10px] text-slate-600 rounded px-1.5 py-1 font-medium transition duration-150 focus:ring-0 focus:outline-hidden text-center truncate"
                    id={`calendar-remarks-${day.dateNumber}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DAILY ATTENDANCE REGISTER (Synchronized tabular interface below the calendar) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs" id="month-attendance-register-section">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-2">
            <FileText className="w-4.5 h-4.5 text-[#1e40af]" />
            <h3 className="text-sm font-bold text-slate-800">
              Daily Attendance Register Ledger — {MONTH_NAMES[monthIndex]} {year}
            </h3>
          </div>
          <span className="text-[10px] font-bold text-slate-500 font-mono bg-slate-100 rounded-lg px-3 py-1">
            Bidirectional Real-Time Sync
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-500 font-semibold text-[10px] uppercase tracking-wider select-none">
                <th className="py-2.5 px-4 font-extrabold">Date</th>
                <th className="py-2.5 px-3">Day</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3">In Time</th>
                <th className="py-2.5 px-3">Out Time</th>
                <th className="py-2.5 px-3">Break</th>
                <th className="py-2.5 px-3 text-center">Work Hours</th>
                <th className="py-2.5 px-3 text-center">Overtime</th>
                <th className="py-2.5 px-3 text-center">Late</th>
                <th className="py-2.5 px-3 text-center">Early Leave</th>
                <th className="py-2.5 px-3 text-center">Holiday / Sunday</th>
                <th className="py-2.5 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-medium">
              {days.map((day) => {
                const isWorked = ['P', 'HD', 'WFH', 'OD'].includes(day.attendanceStatus);
                const isSunOrH = day.isSunday || day.isHoliday;
                
                return (
                  <tr 
                    key={day.dateString} 
                    className={`hover:bg-slate-50/50 transition duration-150 ${
                      day.isSunday ? 'bg-red-50/10' : day.isHoliday ? 'bg-orange-50/10' : ''
                    }`}
                    id={`register-row-${day.dateNumber}`}
                  >
                    {/* Date */}
                    <td className="py-2 px-4 font-bold text-slate-700 font-mono whitespace-nowrap">
                      {String(day.dateNumber).padStart(2, '0')} {MONTH_NAMES[monthIndex].slice(0,3)} {year}
                    </td>
                    
                    {/* Day of Week */}
                    <td className="py-2 px-3 text-slate-500 font-semibold">{day.dayOfWeek}</td>
                    
                    {/* Attendance Status Dropdown Select (Data Validated) */}
                    <td className="py-2 px-3 text-center">
                      <select
                        value={day.attendanceStatus}
                        onChange={(e) => handleUpdateDayField(day.dateNumber, { attendanceStatus: e.target.value as AttendanceCode })}
                        className={`font-black uppercase text-center px-2 py-1 rounded text-[11px] border cursor-pointer ${
                          getStatusColorClass(day.attendanceStatus)
                        }`}
                        id={`register-status-select-${day.dateNumber}`}
                      >
                        {ATTENDANCE_STATUS_OPTIONS.map(opt => (
                          <option key={opt.code} value={opt.code} className="text-slate-800 font-semibold">
                            {opt.code}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* In Time input */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={day.inTime}
                        onChange={(e) => handleUpdateDayField(day.dateNumber, { inTime: e.target.value })}
                        disabled={!isWorked}
                        placeholder={isWorked ? "09:00" : "--"}
                        className={`w-14 text-center font-mono text-[11px] border border-slate-200 rounded py-1 px-1.5 focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden ${
                          !isWorked ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : 'bg-white text-slate-800 font-semibold'
                        }`}
                      />
                    </td>

                    {/* Out Time input */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={day.outTime}
                        onChange={(e) => handleUpdateDayField(day.dateNumber, { outTime: e.target.value })}
                        disabled={!isWorked}
                        placeholder={isWorked ? "18:00" : "--"}
                        className={`w-14 text-center font-mono text-[11px] border border-slate-200 rounded py-1 px-1.5 focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden ${
                          !isWorked ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : 'bg-white text-slate-800 font-semibold'
                        }`}
                      />
                    </td>

                    {/* Break Time input */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={day.breakTime}
                        onChange={(e) => handleUpdateDayField(day.dateNumber, { breakTime: e.target.value })}
                        disabled={!isWorked}
                        placeholder={isWorked ? "01:00" : "--"}
                        className={`w-14 text-center font-mono text-[11px] border border-slate-200 rounded py-1 px-1.5 focus:ring-1 focus:ring-[#1e40af] focus:outline-hidden ${
                          !isWorked ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed' : 'bg-white text-slate-800'
                        }`}
                      />
                    </td>

                    {/* Automatically Calculated: Working Hours */}
                    <td className="py-2 px-3 text-center bg-slate-50/50">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                        day.workingHours > 0 ? 'text-indigo-700 bg-indigo-50/80 font-extrabold' : 'text-slate-400'
                      }`}>
                        {day.workingHours > 0 ? `${day.workingHours} hrs` : '0.0'}
                      </span>
                    </td>

                    {/* Automatically Calculated: Overtime Hours */}
                    <td className="py-2 px-3 text-center bg-slate-50/50">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                        day.overtime > 0 ? 'text-purple-700 bg-purple-50 font-extrabold border border-purple-100' : 'text-slate-400'
                      }`}>
                        {day.overtime > 0 ? `+${day.overtime} hrs` : '0.0'}
                      </span>
                    </td>

                    {/* Automatically Flagged: Late Arrival */}
                    <td className="py-2 px-3 text-center">
                      {isWorked && day.isLate ? (
                        <span className="px-2 py-0.5 rounded bg-pink-100 border border-pink-200 text-pink-700 font-bold text-[10px]">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px]">No</span>
                      )}
                    </td>

                    {/* Automatically Flagged: Early Leave */}
                    <td className="py-2 px-3 text-center">
                      {isWorked && day.isEarlyLeave ? (
                        <span className="px-2 py-0.5 rounded bg-rose-100 border border-rose-200 text-rose-700 font-bold text-[10px]">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px]">No</span>
                      )}
                    </td>

                    {/* Automatically Flagged: Holiday/Sunday */}
                    <td className="py-2 px-3 text-center">
                      {isSunOrH ? (
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                          day.isHoliday 
                            ? 'bg-orange-100 border border-orange-200 text-orange-700' 
                            : 'bg-slate-200 border border-slate-300 text-slate-600'
                        }`}>
                          {day.isHoliday ? 'Holiday' : 'Sunday'}
                        </span>
                      ) : (
                        <span className="text-slate-300">--</span>
                      )}
                    </td>

                    {/* Remarks Input */}
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        value={day.remarks}
                        onChange={(e) => handleUpdateDayField(day.dateNumber, { remarks: e.target.value })}
                        placeholder="Daily logs & comments..."
                        className="w-full bg-transparent hover:bg-slate-100 border border-transparent hover:border-slate-200 focus:border-slate-300 focus:bg-white text-[11px] rounded px-2 py-1 text-slate-700 font-medium"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
