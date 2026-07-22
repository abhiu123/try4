/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, Save, RotateCcw, Download, Upload, 
  HelpCircle, Sparkles, Grid3X3, Clock, AlertCircle, CheckCircle, 
  Settings, Users, Briefcase, MapPin, Building, Lock, GitBranch, Github
} from 'lucide-react';
import { EmployeeInfo } from '../types';

interface ExcelHeaderProps {
  employee: EmployeeInfo;
  onUpdateEmployee: (updated: EmployeeInfo) => void;
  onSave: () => void;
  onReset: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBulkAction: (actionType: 'fill-present' | 'clear' | 'random-late' | 'random-ot') => void;
  onLogout?: () => void;
  onOpenGitHubSync?: () => void;
}

export default function ExcelHeader({
  employee,
  onUpdateEmployee,
  onSave,
  onReset,
  onExport,
  onImport,
  onBulkAction,
  onLogout,
  onOpenGitHubSync
}: ExcelHeaderProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'formulas' | 'data' | 'view' | 'settings'>('home');
  const [isEditingEmployee, setIsEditingEmployee] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<EmployeeInfo>({ ...employee });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveEmployeeInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateEmployee(editedEmployee);
    setIsEditingEmployee(false);
  };

  const handleCancelEmployeeEdit = () => {
    setEditedEmployee({ ...employee });
    setIsEditingEmployee(false);
  };

  return (
    <header className="bg-slate-50 border-b border-slate-200 shadow-sm font-sans" id="excel-header-bar">
      {/* Excel Title Bar */}
      <div className="bg-[#1e40af] text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileSpreadsheet className="w-5 h-5 text-white" />
          <span className="font-semibold text-sm tracking-wide">MKG_GROUPS_HR_ABHIU_2026.xlsx - Excel Online</span>
          <span className="bg-[#1c3d97] text-blue-100 text-[10px] px-2 py-0.5 rounded font-mono font-medium">v1.2 (2026 SPEC)</span>
        </div>
        
        <div className="flex items-center space-x-4 text-xs font-medium">
          <button 
            onClick={onSave}
            className="flex items-center space-x-1 hover:bg-[#3b82f6] px-2.5 py-1 rounded transition duration-150"
            title="Save changes to local storage"
            id="excel-save-btn"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">Save Workbook</span>
          </button>
          
          <button 
            onClick={onReset}
            className="flex items-center space-x-1 hover:bg-[#3b82f6] px-2.5 py-1 rounded transition duration-150 text-blue-100 hover:text-white"
            title="Restore default realistic database"
            id="excel-reset-btn"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <span className="h-4 w-[1px] bg-[#3b82f6]/50"></span>

          <div className="text-blue-100 text-[11px]">
            Active User: <span className="text-white font-semibold">HR Admin</span>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center space-x-1 hover:bg-rose-700 bg-rose-600 text-white px-2.5 py-1 rounded transition duration-150 shadow-xs cursor-pointer text-[10px] sm:text-[11px] font-bold"
              title="Securely Lock Workspace Database"
              id="excel-lock-btn"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock DB</span>
            </button>
          )}
        </div>
      </div>

      {/* Excel Ribbon Tabs Navigation */}
      <div className="bg-white border-b border-slate-200 px-4 flex items-center justify-between text-xs overflow-x-auto scrollbar-none">
        <div className="flex space-x-1 pt-1">
          {[
            { id: 'home', label: 'Home & Operations' },
            { id: 'formulas', label: 'Formulas & Rules' },
            { id: 'data', label: 'Import / Export' },
            { id: 'view', label: 'Grid Settings' },
            { id: 'settings', label: 'Configure Profile' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-medium border-b-2 transition duration-150 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-[#1e40af] text-[#1e40af] bg-blue-50/40 font-semibold' 
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
              id={`ribbon-tab-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        
        <div className="hidden md:flex items-center space-x-1.5 text-xs text-slate-500 py-1.5 pr-2">
          <Sparkles className="w-4 h-4 text-[#3b82f6] animate-pulse" />
          <span className="font-medium text-[#1e40af]">Real-Time Sync Active</span>
        </div>
      </div>

      {/* Excel Ribbon Toolbar Content */}
      <div className="bg-slate-100 p-2.5 border-b border-slate-200 flex flex-wrap gap-4 items-center" id="excel-ribbon-toolbar">
        {activeTab === 'home' && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-1 bg-white p-1 rounded border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1.5">Bulk Actions:</span>
              <button
                onClick={() => onBulkAction('fill-present')}
                className="bg-[#1e40af] hover:bg-[#2563eb] text-white font-medium px-3 py-1 rounded shadow-xs transition duration-150 flex items-center space-x-1 cursor-pointer text-xs"
                title="Mark all weekdays as Present 'P'"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Set All Weekdays to Present (P)</span>
              </button>
              
              <button
                onClick={() => onBulkAction('clear')}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium px-3 py-1 rounded transition duration-150 flex items-center space-x-1 cursor-pointer text-xs"
                title="Reset all days to initial P / WO / H defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Clean Slates</span>
              </button>
            </div>

            <div className="flex items-center space-x-1 bg-white p-1 rounded border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-1.5">Simulation:</span>
              <button
                onClick={() => onBulkAction('random-late')}
                className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-medium px-2.5 py-1 rounded transition duration-150 text-xs"
                title="Inject some randomized Late Arrivals to demo rules"
              >
                <Clock className="w-3.5 h-3.5 inline mr-1 text-amber-600" />
                <span>Inject Lates</span>
              </button>
              <button
                onClick={() => onBulkAction('random-ot')}
                className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-medium px-2.5 py-1 rounded transition duration-150 text-xs"
                title="Inject random overtime hours to populate charts"
              >
                <Sparkles className="w-3.5 h-3.5 inline mr-1 text-purple-600" />
                <span>Inject Overtime</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'formulas' && (
          <div className="flex items-center space-x-4 bg-white p-2 rounded border border-slate-200 shadow-xs text-xs max-w-4xl">
            <div className="flex items-start space-x-2 text-slate-700">
              <AlertCircle className="w-5 h-5 text-[#3b82f6] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#1e40af]">Critical HR Attendance Counting Formula:</span>
                <p className="text-slate-600 mt-0.5 leading-relaxed">
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#1e40af] font-mono font-bold text-[11px]">
                    Attendance Count = (Present + WFH + OD + HD) - (Half Days / 2)
                  </code>
                  . Attendance % = <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#1e40af] font-mono font-bold text-[11px]">Attendance Count ÷ Working Days × 100</code>.
                  This ensures half-days are counted exactly as 0.5 and never double-counted (since they are nested inside Present days).
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="flex items-center space-x-3">
            <button
              onClick={onExport}
              className="bg-[#1e40af] hover:bg-[#2563eb] text-white font-medium px-3 py-1 rounded transition duration-150 flex items-center space-x-1.5 text-xs shadow-xs cursor-pointer"
              title="Download full workbook backup as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Workbook (.json)</span>
            </button>
            
            <div className="relative">
              <input
                type="file"
                ref={fileInputRef}
                onChange={onImport}
                accept=".json"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium px-3 py-1 rounded transition duration-150 flex items-center space-x-1.5 text-xs cursor-pointer"
                title="Upload exported JSON to restore your attendance records"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span>Import Workbook (.json)</span>
              </button>
            </div>

            {onOpenGitHubSync && (
              <button
                onClick={onOpenGitHubSync}
                className="bg-slate-850 hover:bg-slate-900 text-white font-semibold px-3 py-1 rounded transition duration-150 flex items-center space-x-1.5 text-xs shadow-xs cursor-pointer"
                title="Establish sync connection with a GitHub Repository"
              >
                <Github className="w-3.5 h-3.5 text-blue-400" />
                <span>Connect GitHub Sync</span>
              </button>
            )}

            <span className="text-xs text-slate-500 italic">Save or retrieve full records anytime.</span>
          </div>
        )}

        {activeTab === 'view' && (
          <div className="flex items-center space-x-4 text-xs text-slate-600 bg-white p-2 rounded border border-slate-200">
            <label className="flex items-center space-x-2 font-medium text-slate-700">
              <Grid3X3 className="w-4 h-4 text-slate-400" />
              <span>Gridlines: </span>
              <span className="text-[#1e40af] font-bold">Enabled (A4 Optimized)</span>
            </label>
            <span className="h-4 w-[1px] bg-slate-200"></span>
            <label className="flex items-center space-x-2 font-medium text-slate-700">
              <span>View:</span>
              <span className="bg-slate-100 border border-slate-300 rounded px-1.5 py-0.5 text-[10px]">Print Layout (Landscape A4)</span>
            </label>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="flex flex-wrap items-center gap-3 w-full">
            {!isEditingEmployee ? (
              <div className="flex flex-wrap items-center gap-4 text-xs bg-white px-3 py-2 rounded border border-slate-200 w-full justify-between">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4 text-[#1e40af]" />
                    <span className="font-semibold text-slate-700">{employee.name}</span>
                    <span className="text-slate-400 font-mono">({employee.id})</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <div className="flex items-center space-x-1 text-slate-600">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{employee.role} ({employee.department})</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <div className="flex items-center space-x-1 text-slate-600">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Hours: {employee.officeStartTime} - {employee.officeClosingTime} ({employee.standardWorkingHours} hrs standard)</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setEditedEmployee({ ...employee });
                    setIsEditingEmployee(true);
                  }}
                  className="bg-blue-50 hover:bg-blue-100 text-[#1e40af] font-semibold px-3 py-1 rounded border border-blue-200 transition duration-150"
                >
                  Edit Profile & Schedule
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveEmployeeInfo} className="bg-white p-3 rounded border border-slate-200 shadow-sm w-full text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Employee Name</label>
                    <input
                      type="text"
                      value={editedEmployee.name}
                      onChange={e => setEditedEmployee({ ...editedEmployee, name: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={editedEmployee.companyName}
                      onChange={e => setEditedEmployee({ ...editedEmployee, companyName: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Office Location</label>
                    <input
                      type="text"
                      value={editedEmployee.location}
                      onChange={e => setEditedEmployee({ ...editedEmployee, location: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium focus:ring-1 focus:ring-[#1e40af] focus:border-[#1e40af]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Department</label>
                    <input
                      type="text"
                      value={editedEmployee.department}
                      onChange={e => setEditedEmployee({ ...editedEmployee, department: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Office Start (Late if &gt;+15m)</label>
                    <input
                      type="text"
                      value={editedEmployee.officeStartTime}
                      placeholder="e.g. 09:00"
                      onChange={e => setEditedEmployee({ ...editedEmployee, officeStartTime: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Office Closing Time</label>
                    <input
                      type="text"
                      value={editedEmployee.officeClosingTime}
                      placeholder="e.g. 18:00"
                      onChange={e => setEditedEmployee({ ...editedEmployee, officeClosingTime: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Standard Work Hours</label>
                    <input
                      type="number"
                      value={editedEmployee.standardWorkingHours}
                      onChange={e => setEditedEmployee({ ...editedEmployee, standardWorkingHours: parseFloat(e.target.value) || 8 })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-slate-800 font-mono"
                      required
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={handleCancelEmployeeEdit}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#1e40af] hover:bg-[#2563eb] text-white px-4 py-1 rounded font-semibold"
                  >
                    Apply & Sync Workbook
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
