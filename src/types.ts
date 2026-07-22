/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AttendanceCode = 'P' | 'A' | 'HD' | 'CL' | 'SL' | 'EL' | 'WFH' | 'OD' | 'WO' | 'H';

export interface EmployeeInfo {
  id: string;
  name: string;
  role: string;
  department: string;
  companyName: string;
  location: string;
  officeStartTime: string;  // e.g., "09:00" (Late arrival after grace, e.g. "09:15")
  officeClosingTime: string;  // e.g., "18:00"
  standardWorkingHours: number; // e.g., 8
  baseSalary?: number; // Base monthly salary (e.g. 26000)
  hraAllowance?: number; // HRA Allowance (e.g. 5000)
  specialAllowance?: number; // Special Allowance (e.g. 3000)
  customBonus?: number; // Other Incentive/Bonus (e.g. 2000)
  customDeduction?: number; // Other Deduction (e.g. 1500)
  advanceDeduction?: number; // Advance amount deducted from salary this month
  openingAdvance?: number; // Opening Advance balance
  duringMonthAdvance?: number; // Advance paid during the month
  advanceDue?: number; // Remaining advance due
  
  // KYC fields
  joiningDate?: string;
  qualification?: string;
  address?: string;
  panCard?: string;
  aadhaarCard?: string;
  dependents?: string; // Nominee / Dependent name and relationship
  passportNo?: string;
  voterId?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  kycVerified?: boolean;
}

export interface DayRecord {
  dateString: string;    // "YYYY-MM-DD"
  dateNumber: number;    // 1-31
  dayOfWeek: string;     // "Monday", "Tuesday", etc.
  isSunday: boolean;
  isHoliday: boolean;
  holidayName?: string;
  holidayType?: 'National' | 'State' | 'Company';
  
  // Core editable fields
  attendanceStatus: AttendanceCode;
  inTime: string;        // "HH:MM"
  outTime: string;       // "HH:MM"
  breakTime: string;     // "HH:MM"
  remarks: string;
  
  // Computed (automatically updated on modification)
  workingHours: number;  // decimal hours (e.g., 8.5)
  overtime: number;      // decimal hours
  isLate: boolean;       // inTime > "09:15"
  isEarlyLeave: boolean; // outTime < "18:00"
}

export interface MonthlySummary {
  calendarDays: number;
  sundays: number;
  publicHolidays: number;
  companyHolidays: number;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  leaveDays: number;
  wfhDays: number;
  onDutyDays: number;
  lateDays: number;
  earlyLeaveDays: number;
  overtimeHours: number;
  totalWorkingHours: number;
  avgDailyWorkingHours: number;
  attendancePercentage: number;
}
