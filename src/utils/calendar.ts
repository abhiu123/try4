/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DayRecord, MonthlySummary, AttendanceCode, EmployeeInfo } from '../types';

// Dynamic function to get standard list of Holidays (including National, West Bengal Govt, and Company Holidays) for any year
export function getHolidaysForYear(
  year: number,
  listType: 'wb' | 'armg' = 'armg'
): { [dateString: string]: { name: string; type: 'National' | 'State' | 'Company' } } {
  if (listType === 'armg') {
    const holidays: { [dateString: string]: { name: string; type: 'National' | 'State' | 'Company' } } = {};
    
    // Year-round default standard holidays for M/S. A R M G & ASSOCIATES
    holidays[`${year}-01-26`] = { name: "Republic Day", type: 'National' };
    holidays[`${year}-05-01`] = { name: "May Day", type: 'Company' };
    holidays[`${year}-08-15`] = { name: "Independence Day", type: 'National' };
    holidays[`${year}-10-02`] = { name: "Gandhi Jayanti", type: 'National' };
    holidays[`${year}-12-25`] = { name: "Christmas Day (Half Day)", type: 'Company' };

    if (year === 2026) {
      holidays['2026-10-17'] = { name: "Durga Shasthi", type: 'Company' };
      holidays['2026-10-18'] = { name: "Durga Saptami", type: 'Company' };
      holidays['2026-10-19'] = { name: "Durga Ashtami", type: 'Company' };
      holidays['2026-10-20'] = { name: "Maha Nobomi", type: 'Company' };
      holidays['2026-10-21'] = { name: "Bijoy Dashmi", type: 'Company' };
      holidays['2026-10-25'] = { name: "Lokhi Puja (Optional - Any One)", type: 'Company' };
      holidays['2026-11-09'] = { name: "Diwali & Kali Puja", type: 'Company' };
      holidays['2026-11-11'] = { name: "Bhai Fonta (Optional - Any One)", type: 'Company' };
      holidays['2026-11-16'] = { name: "Chhat Puja (Optional - Any One)", type: 'Company' };
      holidays['2026-03-23'] = { name: "Election Holiday (Option 1)", type: 'Company' };
      holidays['2026-04-29'] = { name: "Election Holiday (Option 2)", type: 'Company' };
    } else if (year === 2027) {
      holidays['2027-03-22'] = { name: "Doljatra / Holi", type: 'Company' };
    }
    return holidays;
  }

  const holidays: { [dateString: string]: { name: string; type: 'National' | 'State' | 'Company' } } = {
    [`${year}-01-01`]: { name: "New Year's Day", type: 'Company' },
    [`${year}-01-23`]: { name: "Netaji Bose Birth Anniversary (WB)", type: 'State' },
    [`${year}-01-26`]: { name: "Republic Day", type: 'National' },
    [`${year}-04-14`]: { name: "Bengali New Year / Ambedkar Jayanti (WB)", type: 'State' },
    [`${year}-05-01`]: { name: "May Day / Labour Day", type: 'Company' },
    [`${year}-08-15`]: { name: "Independence Day", type: 'National' },
    [`${year}-10-02`]: { name: "Mahatma Gandhi Birth Anniversary", type: 'National' },
    [`${year}-12-25`]: { name: "Christmas Day", type: 'Company' },
  };

  // West Bengal Public Holidays & Indian National Movable Holidays
  if (year === 2025) {
    holidays['2025-02-02'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2025-02-26'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2025-03-14'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2025-04-18'] = { name: "Good Friday", type: 'National' };
    holidays['2025-05-12'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2025-06-07'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2025-07-06'] = { name: "Muharram", type: 'State' };
    holidays['2025-09-05'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2025-09-29'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2025-09-30'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2025-10-01'] = { name: "Durga Puja - Nabami (WB)", type: 'State' };
    holidays['2025-10-02'] = { name: "Gandhi Jayanti & Durga Puja Dashami (WB)", type: 'National' };
    holidays['2025-10-06'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2025-10-20'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2025-10-22'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2026) {
    holidays['2026-01-25'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2026-02-17'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2026-03-03'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2026-04-03'] = { name: "Good Friday", type: 'National' };
    holidays['2026-05-15'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2026-06-18'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2026-07-17'] = { name: "Muharram", type: 'State' };
    holidays['2026-09-15'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2026-10-17'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2026-10-18'] = { name: "Durga Puja - Ashtami/Nabami (WB)", type: 'State' };
    holidays['2026-10-19'] = { name: "Durga Puja - Vijaya Dashami (WB)", type: 'State' };
    holidays['2026-10-20'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2026-11-08'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2026-11-14'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2027) {
    holidays['2027-02-11'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2027-03-06'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2027-03-22'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2027-03-26'] = { name: "Good Friday", type: 'National' };
    holidays['2027-05-20'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2027-06-07'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2027-07-06'] = { name: "Muharram", type: 'State' };
    holidays['2027-09-04'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2027-10-07'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2027-10-08'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2027-10-09'] = { name: "Durga Puja - Nabami/Dashami (WB)", type: 'State' };
    holidays['2027-10-14'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2027-10-29'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2027-10-31'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2028) {
    holidays['2028-01-31'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2028-02-23'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2028-03-11'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2028-04-14'] = { name: "Good Friday & Bengali New Year", type: 'National' };
    holidays['2028-05-08'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2028-05-26'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2028-06-25'] = { name: "Muharram", type: 'State' };
    holidays['2028-08-24'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2028-09-25'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2028-09-26'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2028-09-27'] = { name: "Durga Puja - Nabami/Vijaya Dashami (WB)", type: 'State' };
    holidays['2028-10-02'] = { name: "Gandhi Jayanti & Lakshmi Puja (WB)", type: 'National' };
    holidays['2028-10-17'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2028-10-19'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2029) {
    holidays['2029-01-20'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2029-02-12'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2029-02-28'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2029-03-30'] = { name: "Good Friday", type: 'National' };
    holidays['2029-05-27'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2029-05-15'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2029-06-14'] = { name: "Muharram", type: 'State' };
    holidays['2029-08-13'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2029-10-13'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2029-10-14'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2029-10-15'] = { name: "Durga Puja - Nabami/Dashami (WB)", type: 'State' };
    holidays['2029-10-22'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2029-11-05'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2029-11-07'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2030) {
    holidays['2030-02-08'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2030-03-03'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2030-03-19'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2030-04-19'] = { name: "Good Friday", type: 'National' };
    holidays['2030-05-17'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2030-05-05'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2030-06-04'] = { name: "Muharram", type: 'State' };
    holidays['2030-08-03'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2030-10-03'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2030-10-04'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2030-10-05'] = { name: "Durga Puja - Nabami/Dashami (WB)", type: 'State' };
    holidays['2030-10-11'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2030-10-26'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2030-10-28'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2031) {
    holidays['2031-01-28'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2031-02-21'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2031-03-09'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2031-04-11'] = { name: "Good Friday", type: 'National' };
    holidays['2031-05-06'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2031-04-24'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2031-05-24'] = { name: "Muharram", type: 'State' };
    holidays['2031-07-23'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2031-10-22'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2031-10-23'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2031-10-24'] = { name: "Durga Puja - Nabami/Vijaya Dashami (WB)", type: 'State' };
    holidays['2031-10-30'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2031-11-14'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2031-11-16'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2032) {
    holidays['2032-02-15'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2032-03-10'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2032-03-27'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2032-03-26'] = { name: "Good Friday", type: 'National' };
    holidays['2032-05-24'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2032-04-12'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2032-05-12'] = { name: "Muharram", type: 'State' };
    holidays['2032-07-11'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2032-10-11'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2032-10-12'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2032-10-13'] = { name: "Durga Puja - Nabami/Vijaya Dashami (WB)", type: 'State' };
    holidays['2032-10-18'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2032-11-02'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2032-11-04'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2033) {
    holidays['2033-02-04'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2033-02-28'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2033-03-16'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2033-04-15'] = { name: "Good Friday", type: 'National' };
    holidays['2033-05-13'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2033-04-01'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2033-05-01'] = { name: "May Day & Muharram (WB)", type: 'Company' };
    holidays['2033-06-30'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2033-09-30'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2033-10-01'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2033-10-02'] = { name: "Gandhi Jayanti & Durga Puja Nabami (WB)", type: 'National' };
    holidays['2033-10-03'] = { name: "Durga Puja - Vijaya Dashami (WB)", type: 'State' };
    holidays['2033-10-07'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2033-10-22'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2033-10-24'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2034) {
    holidays['2034-01-24'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2034-02-17'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2034-03-05'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2034-04-07'] = { name: "Good Friday", type: 'National' };
    holidays['2034-05-02'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2034-03-21'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2034-04-20'] = { name: "Muharram", type: 'State' };
    holidays['2034-06-19'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2034-10-19'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2034-10-20'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2034-10-21'] = { name: "Durga Puja - Nabami/Vijaya Dashami (WB)", type: 'State' };
    holidays['2034-10-26'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2034-11-10'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2034-11-12'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else if (year === 2035) {
    holidays['2035-02-12'] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays['2035-03-07'] = { name: "Maha Shivratri", type: 'State' };
    holidays['2035-03-24'] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays['2035-03-23'] = { name: "Good Friday", type: 'National' };
    holidays['2035-05-22'] = { name: "Buddha Purnima", type: 'State' };
    holidays['2035-03-11'] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays['2035-04-10'] = { name: "Muharram", type: 'State' };
    holidays['2035-06-09'] = { name: "Eid-e-Milad", type: 'State' };
    holidays['2035-10-08'] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays['2035-10-09'] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays['2035-10-10'] = { name: "Durga Puja - Nabami/Vijaya Dashami (WB)", type: 'State' };
    holidays['2035-10-15'] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays['2035-10-30'] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays['2035-11-01'] = { name: "Bhai Phonta (WB)", type: 'State' };
  } else {
    // Generically place movable holidays safely for any other year requested
    holidays[`${year}-02-05`] = { name: "Saraswati Puja (WB)", type: 'State' };
    holidays[`${year}-03-08`] = { name: "Maha Shivratri", type: 'State' };
    holidays[`${year}-03-25`] = { name: "Holi / Doljatra (WB)", type: 'State' };
    holidays[`${year}-04-10`] = { name: "Good Friday", type: 'National' };
    holidays[`${year}-05-15`] = { name: "Buddha Purnima", type: 'State' };
    holidays[`${year}-06-15`] = { name: "Id-uz-Zuha (Bakrid)", type: 'State' };
    holidays[`${year}-07-15`] = { name: "Muharram", type: 'State' };
    holidays[`${year}-09-15`] = { name: "Eid-e-Milad", type: 'State' };
    holidays[`${year}-10-12`] = { name: "Durga Puja - Saptami (WB)", type: 'State' };
    holidays[`${year}-10-13`] = { name: "Durga Puja - Ashtami (WB)", type: 'State' };
    holidays[`${year}-10-14`] = { name: "Durga Puja - Nabami/Dashami (WB)", type: 'State' };
    holidays[`${year}-10-20`] = { name: "Lakshmi Puja (WB)", type: 'State' };
    holidays[`${year}-11-04`] = { name: "Kali Puja / Diwali (WB)", type: 'State' };
    holidays[`${year}-11-06`] = { name: "Bhai Phonta (WB)", type: 'State' };
  }

  return holidays;
}

// Retain a pre-compiled HOLIDAYS_2026 constant mapping for legacy compatibility
export const HOLIDAYS_2026: { [dateString: string]: { name: string; type: 'National' | 'State' | 'Company' } } = getHolidaysForYear(2026);

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DAY_NAMES = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

// Helper to convert "HH:MM" string to minutes
export function timeToMinutes(timeStr: string): number {
  if (!timeStr || !timeStr.includes(':')) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return 0;
  return h * 60 + m;
}

// Helper to convert minutes to "HH:MM"
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Check if a time is after the Office Start Time (Late)
export function checkIsLate(inTime: string, officeStartTime: string): boolean {
  if (!inTime) return false;
  const inMins = timeToMinutes(inTime);
  const startMins = timeToMinutes(officeStartTime);
  // Standard grace period is 15 minutes, so late after officeStartTime + 15 mins
  return inMins > (startMins + 15);
}

// Check if a time is before the Office Closing Time (Early Leave)
export function checkIsEarlyLeave(outTime: string, officeClosingTime: string): boolean {
  if (!outTime) return false;
  const outMins = timeToMinutes(outTime);
  const closingMins = timeToMinutes(officeClosingTime);
  return outMins < closingMins;
}

// Recalculates working hours and overtime for a day based on status and times
export function recalculateDayStats(day: DayRecord, employee: EmployeeInfo): DayRecord {
  const status = day.attendanceStatus;
  
  // Only active worked statuses have hours
  const isWorked = ['P', 'HD', 'WFH', 'OD'].includes(status);
  
  if (!isWorked) {
    return {
      ...day,
      workingHours: 0,
      overtime: 0,
      isLate: false,
      isEarlyLeave: false,
    };
  }

  // Calculate working hours: Out Time - In Time - Break Time
  const inMins = timeToMinutes(day.inTime);
  const outMins = timeToMinutes(day.outTime);
  const breakMins = timeToMinutes(day.breakTime);
  
  let workMins = outMins - inMins - breakMins;
  if (workMins < 0) workMins = 0;
  
  const workingHours = Math.round((workMins / 60) * 100) / 100;
  
  // Standard hours based on full vs half day
  const standardHoursForDay = status === 'HD' 
    ? employee.standardWorkingHours / 2 
    : employee.standardWorkingHours;
    
  const overtime = workingHours > standardHoursForDay 
    ? Math.round((workingHours - standardHoursForDay) * 100) / 100 
    : 0;
    
  const isLate = checkIsLate(day.inTime, employee.officeStartTime);
  const isEarlyLeave = checkIsEarlyLeave(day.outTime, employee.officeClosingTime);
  
  return {
    ...day,
    workingHours,
    overtime,
    isLate,
    isEarlyLeave,
  };
}

// Initialize a clean month of records
export function generateMonthRecords(
  monthIndex: number, 
  employee: EmployeeInfo, 
  year: number = 2026, 
  holidayType: 'wb' | 'armg' = 'armg'
): DayRecord[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const records: DayRecord[] = [];
  
  for (let dateNumber = 1; dateNumber <= daysInMonth; dateNumber++) {
    const date = new Date(year, monthIndex, dateNumber);
    const dateString = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(dateNumber).padStart(2, '0')}`;
    
    // JS getDay is 0 for Sunday, 1 for Monday ... 6 for Saturday
    const jsDay = date.getDay();
    const isSunday = jsDay === 0;
    
    // Day of week name (we map Sunday to Sunday, etc.)
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = dayNames[jsDay];
    
    // Check if Holiday using the year-specific holiday lookup
    const yearHolidays = getHolidaysForYear(year, holidayType);
    const holiday = yearHolidays[dateString];
    const isHoliday = !!holiday;
    const holidayName = holiday ? holiday.name : undefined;
    
    // Set default attendance code
    let attendanceStatus: AttendanceCode = 'P';
    let inTime = employee.officeStartTime;
    let outTime = employee.officeClosingTime;
    let breakTime = "01:00";
    let remarks = '';
    
    if (employee.joiningDate && dateString < employee.joiningDate) {
      attendanceStatus = 'A';
      inTime = '';
      outTime = '';
      breakTime = '';
      remarks = 'Not Joined Yet';
    } else if (isSunday) {
      attendanceStatus = 'WO';
      inTime = '';
      outTime = '';
      breakTime = '';
      remarks = 'Weekly Off';
    } else if (isHoliday) {
      attendanceStatus = 'H';
      inTime = '';
      outTime = '';
      breakTime = '';
      remarks = holidayName || 'Holiday';
    }
    
    const baseRecord: DayRecord = {
      dateString,
      dateNumber,
      dayOfWeek,
      isSunday,
      isHoliday,
      holidayName,
      holidayType: holiday ? holiday.type : undefined,
      attendanceStatus,
      inTime,
      outTime,
      breakTime,
      remarks,
      workingHours: 0,
      overtime: 0,
      isLate: false,
      isEarlyLeave: false,
    };
    
    records.push(recalculateDayStats(baseRecord, employee));
  }
  
  return records;
}

// Generate realistic preset attendance data - modified to be pristine and clean for production use
export function generateRealisticAttendanceData(
  monthIndex: number, 
  employee: EmployeeInfo, 
  year: number = 2026,
  holidayType: 'wb' | 'armg' = 'armg'
): DayRecord[] {
  return generateMonthRecords(monthIndex, employee, year, holidayType);
}

// Calculate the complete summary for a month
export function calculateMonthlySummary(days: DayRecord[]): MonthlySummary {
  const calendarDays = days.length;
  
  // Sundays
  const sundays = days.filter(d => d.isSunday).length;
  
  // State/National/Company Holidays (marked H)
  const allHolidays = days.filter(d => d.isHoliday);
  const publicHolidays = allHolidays.filter(d => 
    d.holidayType === 'National' || d.holidayType === 'State' || 
    (!d.holidayType && d.holidayName && !["New Year's Day", "May Day"].includes(d.holidayName))
  ).length;
  const companyHolidays = allHolidays.filter(d => 
    d.holidayType === 'Company' || 
    (!d.holidayType && d.holidayName && ["New Year's Day", "May Day"].includes(d.holidayName))
  ).length;
  
  // Working Days = Calendar Days - Sundays - Holidays (as specified)
  const workingDays = days.filter(d => !d.isSunday && !d.isHoliday).length;
  
  // Breakdowns
  const presentDays = days.filter(d => d.attendanceStatus === 'P').length;
  const absentDays = days.filter(d => d.attendanceStatus === 'A').length;
  const halfDays = days.filter(d => d.attendanceStatus === 'HD').length;
  const leaveDays = days.filter(d => ['CL', 'SL', 'EL'].includes(d.attendanceStatus)).length;
  const wfhDays = days.filter(d => d.attendanceStatus === 'WFH').length;
  const onDutyDays = days.filter(d => d.attendanceStatus === 'OD').length;
  
  // Late and Early Leaves for worked days
  const activeWorkedStatuses = ['P', 'HD', 'WFH', 'OD'];
  const lateDays = days.filter(d => activeWorkedStatuses.includes(d.attendanceStatus) && d.isLate).length;
  const earlyLeaveDays = days.filter(d => activeWorkedStatuses.includes(d.attendanceStatus) && d.isEarlyLeave).length;
  
  // Working Hours and Overtime sum
  let overtimeHours = 0;
  let totalWorkingHours = 0;
  let activeWorkedCount = 0;
  
  days.forEach(d => {
    if (activeWorkedStatuses.includes(d.attendanceStatus)) {
      totalWorkingHours += d.workingHours;
      overtimeHours += d.overtime;
      if (d.workingHours > 0) {
        activeWorkedCount++;
      }
    }
  });
  
  const avgDailyWorkingHours = activeWorkedCount > 0 
    ? Math.round((totalWorkingHours / activeWorkedCount) * 100) / 100 
    : 0;
  
  // ATTENDANCE COUNT RULE:
  // "Half Days are already included inside Present Days.
  //  Attendance Count = Present Days - (Half Days ÷ 2)
  //  Wait, what if Present Days is just 'P'? If we look at the rule:
  //  'Half Days are already included inside Present Days.'
  //  If Working Days = 26, Present Days = 10, Half Days = 5.
  //  Then Attendance Count = 10 - 2.5 = 7.5 days.
  //  Let's verify: In this rule, 'Present Days' represents the sum of full present days + half present days.
  //  So: 'Present Days' = (P count) + (WFH count) + (OD count) + (HD count).
  //  Let's make sure our summary's 'Present Days' stat displays this combined count, 
  //  OR we clearly count (P + HD + WFH + OD) as Present Days, and then use the exact Excel formula:
  //  Attendance Count = Present Days - (Half Days / 2)
  //  Let's do this exactly!
  const combinedPresentDays = presentDays + halfDays + wfhDays + onDutyDays;
  const attendanceCount = combinedPresentDays - (halfDays / 2);
  
  const attendancePercentage = workingDays > 0 
    ? Math.round((attendanceCount / workingDays) * 1000) / 10 
    : 100;
  
  return {
    calendarDays,
    sundays,
    publicHolidays: publicHolidays || days.filter(d => d.isHoliday && !d.isSunday).length, // fallback
    companyHolidays: companyHolidays || 0,
    workingDays,
    presentDays: combinedPresentDays, // displays the Present Days including Half Days
    absentDays,
    halfDays,
    leaveDays,
    wfhDays,
    onDutyDays,
    lateDays,
    earlyLeaveDays,
    overtimeHours: Math.round(overtimeHours * 100) / 100,
    totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
    avgDailyWorkingHours,
    attendancePercentage: Math.min(100, attendancePercentage)
  };
}

export const ATTENDANCE_STATUS_OPTIONS = [
  { code: 'P', label: 'P - Present', color: 'tag-p text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'A', label: 'A - Absent', color: 'tag-a text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'HD', label: 'HD - Half Day', color: 'tag-hd text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'CL', label: 'CL - Casual Leave', color: 'tag-l text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'SL', label: 'SL - Sick Leave', color: 'tag-l text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'EL', label: 'EL - Earned Leave', color: 'tag-l text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'WFH', label: 'WFH - Work From Home', color: 'bg-purple-600 text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'OD', label: 'OD - On Duty', color: 'bg-[#f97316] text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'WO', label: 'WO - Weekly Off', color: 'tag-wo text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
  { code: 'H', label: 'H - Holiday', color: 'tag-h text-white border-transparent hover:opacity-90', textClass: 'text-white font-bold' },
];

export function getStatusColorClass(status: AttendanceCode): string {
  switch (status) {
    case 'P': return 'tag-p text-white border-transparent';
    case 'A': return 'tag-a text-white border-transparent';
    case 'HD': return 'tag-hd text-white border-transparent';
    case 'CL':
    case 'SL':
    case 'EL': return 'tag-l text-white border-transparent';
    case 'WFH': return 'bg-purple-600 text-white border-transparent';
    case 'OD': return 'bg-[#f97316] text-white border-transparent';
    case 'H': return 'tag-h text-white border-transparent';
    case 'WO': return 'tag-wo text-white border-transparent';
    default: return 'bg-white text-gray-700 border-gray-200';
  }
}
