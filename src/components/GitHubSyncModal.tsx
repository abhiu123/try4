/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * GitHub Repository Backup & Synchronization Module for MKG GROUPS HR ABHIU
 */

import React, { useState, useEffect } from 'react';
import { 
  Github, GitBranch, CloudUpload, CloudDownload, RefreshCw, 
  Key, Database, FileCode, CheckCircle2, AlertTriangle, HelpCircle, 
  ExternalLink, X, Info, Settings, ShieldCheck, ArrowRight
} from 'lucide-react';

interface GitHubSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  getCurrentData: () => any;
  onImportData: (data: any) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function GitHubSyncModal({
  isOpen,
  onClose,
  getCurrentData,
  onImportData,
  showToast
}: GitHubSyncModalProps) {
  // Configuration State
  const [pat, setPat] = useState('');
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [filePath, setFilePath] = useState('mkg_groups_hr_attendance.json');
  const [commitMessage, setCommitMessage] = useState('Auto-sync backup from MKG GROUPS HR ABHIU Portal');
  const [autoBackup, setAutoBackup] = useState(false);

  // Status & UI States
  const [isVerifying, setIsVerifying] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [showTokenHelp, setShowTokenHelp] = useState(false);
  const [repoNotFound, setRepoNotFound] = useState(false);
  const [isCreatingRepo, setIsCreatingRepo] = useState(false);

  // Load configuration from local storage on mount
  useEffect(() => {
    const savedPat = localStorage.getItem('mkg_github_pat') || '';
    const savedOwner = localStorage.getItem('mkg_github_owner') || '';
    const savedRepo = localStorage.getItem('mkg_github_repo') || '';
    const savedBranch = localStorage.getItem('mkg_github_branch') || 'main';
    const savedPath = localStorage.getItem('mkg_github_path') || 'mkg_groups_hr_attendance.json';
    const savedAuto = localStorage.getItem('mkg_github_auto_backup') === 'true';
    const savedLast = localStorage.getItem('mkg_github_last_synced') || null;

    setPat(savedPat);
    setOwner(savedOwner);
    setRepo(savedRepo);
    setBranch(savedBranch);
    setFilePath(savedPath);
    setAutoBackup(savedAuto);
    setLastSynced(savedLast);

    if (savedPat && savedOwner && savedRepo) {
      setIsConnected(true);
    }
  }, []);

  if (!isOpen) return null;

  // Save config to local storage
  const saveGitHubConfig = (
    newPat: string, 
    newOwner: string, 
    newRepo: string, 
    newBranch: string, 
    newPath: string,
    newAuto: boolean
  ) => {
    localStorage.setItem('mkg_github_pat', newPat);
    localStorage.setItem('mkg_github_owner', newOwner);
    localStorage.setItem('mkg_github_repo', newRepo);
    localStorage.setItem('mkg_github_branch', newBranch);
    localStorage.setItem('mkg_github_path', newPath);
    localStorage.setItem('mkg_github_auto_backup', newAuto ? 'true' : 'false');
  };

  // Create a new private repository on GitHub
  const handleCreateRepo = async () => {
    if (!pat.trim() || !repo.trim()) {
      showToast("Token and Repository Name are required to create a repo.", "error");
      return;
    }

    setIsCreatingRepo(true);
    try {
      let finalOwner = owner.trim();
      if (!finalOwner) {
        // Auto-detect owner
        const userRes = await fetch('https://api.github.com/user', {
          headers: {
            'Authorization': `Bearer ${pat.trim()}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        });
        if (userRes.ok) {
          const userData = await userRes.json();
          finalOwner = userData.login;
          setOwner(finalOwner);
        } else {
          throw new Error("Unable to auto-detect GitHub username. Please fill in Owner / Username.");
        }
      }

      const res = await fetch('https://api.github.com/user/repos', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify({
          name: repo.trim(),
          private: true,
          description: 'Secure backup repository for MKG GROUPS HR ABHIU Portal',
          auto_init: true // Generates a README to ensure default branch exists
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || `Repository creation failed with HTTP ${res.status}`);
      }

      const repoInfo = await res.json();
      showToast(`Successfully created private repository '${repoInfo.full_name}' on GitHub!`, "success");
      
      setIsConnected(true);
      setRepoNotFound(false);
      saveGitHubConfig(pat.trim(), finalOwner, repo.trim(), branch.trim(), filePath.trim(), autoBackup);
    } catch (err: any) {
      showToast(`Failed to create repository: ${err.message}`, "error");
    } finally {
      setIsCreatingRepo(false);
    }
  };

  // Test and Validate GitHub Connection
  const handleTestConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pat.trim() || !repo.trim()) {
      showToast("Please fill in the Token and Repository fields.", "error");
      return;
    }

    setIsVerifying(true);
    setRepoNotFound(false);

    try {
      // 1. Verify User/Token credentials by hitting User endpoint
      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!userRes.ok) {
        throw new Error("Invalid GitHub Personal Access Token. Authorization failed.");
      }

      const userData = await userRes.json();
      const detectedOwner = userData.login;
      
      let finalOwner = owner.trim();
      if (!finalOwner) {
        finalOwner = detectedOwner;
        setOwner(detectedOwner);
      }

      // 2. Verify Repository existence
      const repoRes = await fetch(`https://api.github.com/repos/${finalOwner}/${repo.trim()}`, {
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!repoRes.ok) {
        if (repoRes.status === 404) {
          setRepoNotFound(true);
          throw new Error(`Repository '${finalOwner}/${repo}' not found on GitHub. Click 'Create New Repository' below to automatically set it up.`);
        } else {
          throw new Error(`Repository verification failed (HTTP ${repoRes.status}).`);
        }
      }

      const repoInfo = await repoRes.json();
      
      setIsConnected(true);
      setRepoNotFound(false);
      saveGitHubConfig(pat.trim(), finalOwner, repo.trim(), branch.trim(), filePath.trim(), autoBackup);
      showToast(`Connected successfully! Target repo: ${repoInfo.full_name} (${repoInfo.private ? 'Private' : 'Public'})`, "success");
    } catch (err: any) {
      setIsConnected(false);
      showToast(err.message || "Failed to establish GitHub connection.", "error");
    } finally {
      setIsVerifying(false);
    }
  };

  // Push / Backup State to GitHub
  const handlePushToGitHub = async () => {
    if (!isConnected) {
      showToast("Please connect and authenticate your GitHub repository first.", "error");
      return;
    }

    setIsPushing(true);
    const dataToPush = getCurrentData();

    try {
      const url = `https://api.github.com/repos/${owner.trim()}/${repo.trim()}/contents/${filePath.trim()}`;
      
      // Check if file already exists to get its SHA hash (required for updates)
      let fileSha: string | null = null;
      const getFileRes = await fetch(`${url}?ref=${branch.trim()}`, {
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (getFileRes.ok) {
        const fileInfo = await getFileRes.json();
        fileSha = fileInfo.sha;
      }

      // Convert JSON state payload to Base64 (supporting Unicode safely)
      const jsonString = JSON.stringify(dataToPush, null, 2);
      const base64Content = btoa(encodeURIComponent(jsonString).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));

      // Submit file update/creation commit via PUT
      const commitRes = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify({
          message: commitMessage.trim() || 'Auto-sync backup from MKG GROUPS HR ABHIU Portal',
          content: base64Content,
          sha: fileSha || undefined,
          branch: branch.trim()
        })
      });

      if (!commitRes.ok) {
        const errBody = await commitRes.json().catch(() => ({}));
        throw new Error(errBody.message || `Commit failed with HTTP ${commitRes.status}`);
      }

      const timestamp = new Date().toLocaleString();
      setLastSynced(timestamp);
      localStorage.setItem('mkg_github_last_synced', timestamp);

      showToast("Attendance workbook securely backed up to GitHub repository!", "success");
    } catch (err: any) {
      showToast(`GitHub Backup failed: ${err.message}`, "error");
    } finally {
      setIsPushing(false);
    }
  };

  // Pull / Restore State from GitHub
  const handlePullFromGitHub = async () => {
    if (!isConnected) {
      showToast("Please connect and authenticate your GitHub repository first.", "error");
      return;
    }

    if (!window.confirm("WARNING: Restoring from GitHub will overwrite your current active browser attendance sheet. Are you sure you want to pull?")) {
      return;
    }

    setIsPulling(true);

    try {
      const url = `https://api.github.com/repos/${owner.trim()}/${repo.trim()}/contents/${filePath.trim()}?ref=${branch.trim()}`;
      
      const getFileRes = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${pat.trim()}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!getFileRes.ok) {
        if (getFileRes.status === 404) {
          throw new Error(`File '${filePath}' not found on branch '${branch}'. Please backup first to create the file.`);
        } else {
          throw new Error(`Failed to retrieve file (HTTP ${getFileRes.status})`);
        }
      }

      const fileInfo = await getFileRes.json();
      
      // Decode Base64 safely supporting Unicode
      const base64Clean = fileInfo.content.replace(/\s/g, '');
      const decodedString = decodeURIComponent(atob(base64Clean).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const parsedPayload = JSON.parse(decodedString);

      // Simple structural validation
      if (!parsedPayload.employees || !parsedPayload.allMonthsData) {
        throw new Error("Invalid file schema. The selected JSON is not a valid MKG Attendance Workbook backup.");
      }

      // Load into application state
      onImportData(parsedPayload);

      const timestamp = new Date().toLocaleString();
      setLastSynced(timestamp);
      localStorage.setItem('mkg_github_last_synced', timestamp);

      showToast(`Successfully pulled and synchronized ${parsedPayload.employees.length} employee records from GitHub!`, "success");
    } catch (err: any) {
      showToast(`GitHub Restore failed: ${err.message}`, "error");
    } finally {
      setIsPulling(false);
    }
  };

  const handleDisconnect = () => {
    if (window.confirm("Are you sure you want to disconnect and clear GitHub settings?")) {
      localStorage.removeItem('mkg_github_pat');
      localStorage.removeItem('mkg_github_owner');
      localStorage.removeItem('mkg_github_repo');
      localStorage.removeItem('mkg_github_branch');
      localStorage.removeItem('mkg_github_path');
      localStorage.removeItem('mkg_github_last_synced');
      
      setPat('');
      setOwner('');
      setRepo('');
      setBranch('main');
      setFilePath('mkg_groups_hr_attendance.json');
      setIsConnected(false);
      setLastSynced(null);
      showToast("GitHub connection configuration cleared.", "info");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        
        {/* Header Title */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Github className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="font-bold text-sm tracking-wide uppercase">GitHub Cloud Repository Sync</h2>
              <p className="text-[10px] text-slate-400 font-mono">Secure Workbook Offsite Backup & Distribution</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-600 leading-relaxed">
          
          {/* Header branding info banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start space-x-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900 text-[11px]">Syncing with MKG GROUPS HR ABHIU</p>
              <p className="text-blue-800 text-[10px] mt-0.5">
                This feature connects your HR spreadsheet portal directly with your personal or organization GitHub repositories. Back up full databases, share with co-signatories, and restore sheets from any device in seconds.
              </p>
            </div>
          </div>

          {/* GitHub Connection Setup Form */}
          <div className="border border-slate-250 rounded-xl p-4 bg-slate-50/50">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2">
              <span className="font-bold text-slate-700 flex items-center space-x-1.5 uppercase text-[10px] tracking-wider">
                <Settings className="w-4 h-4 text-slate-500" />
                <span>1. Configure Git Linkage Details</span>
              </span>
              <button
                type="button"
                onClick={() => setShowTokenHelp(!showTokenHelp)}
                className="text-blue-600 hover:text-blue-800 font-semibold flex items-center space-x-1 text-[11px]"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>How to get Personal Access Token?</span>
              </button>
            </div>

            {showTokenHelp && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3 mb-4 space-y-1 text-[10px] leading-relaxed">
                <p className="font-bold flex items-center"><ShieldCheck className="w-4 h-4 mr-1 text-amber-700" /> GitHub Token Requirements:</p>
                <ol className="list-decimal pl-4 space-y-1 mt-1 text-amber-800">
                  <li>Go to your GitHub Account <strong>Settings</strong> &rarr; <strong>Developer Settings</strong> &rarr; <strong>Personal Access Tokens</strong> &rarr; <strong>Tokens (classic)</strong>.</li>
                  <li>Click <strong>Generate new token (classic)</strong>.</li>
                  <li>Set Note to <code>MKG Groups HR Portal</code>.</li>
                  <li>Select the <strong><code>repo</code></strong> checkbox scope (Full control of private repositories).</li>
                  <li>Generate and copy the token starting with <code>ghp_</code>.</li>
                  <li>Ensure you create a repository on GitHub (e.g. <code>my-mkg-attendance</code>) before connecting.</li>
                </ol>
              </div>
            )}

            {repoNotFound && (
              <div className="bg-rose-50 border border-rose-200 text-rose-950 rounded-xl p-4 mb-4 space-y-3 text-[11px] leading-relaxed">
                <div className="flex items-start space-x-2.5">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-900">New GitHub Repository Setup Offered</p>
                    <p className="text-rose-800 mt-0.5">
                      The repository <strong>{owner || '[Owner]'}/{repo || '[Repo]'}</strong> does not exist on your account. Click below to automatically create a secure, private repository under your GitHub account:
                    </p>
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleCreateRepo}
                    disabled={isCreatingRepo}
                    className="bg-rose-700 hover:bg-rose-800 text-white font-bold px-4 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-xs transition cursor-pointer text-xs"
                  >
                    {isCreatingRepo ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Github className="w-4 h-4" />
                    )}
                    <span>Create & Link "{repo}" Repository</span>
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleTestConnection} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">GitHub Personal Access Token (PAT)</label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="password"
                      value={pat}
                      onChange={(e) => setPat(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 font-mono text-slate-800 text-[11px] focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isConnected}
                      required
                    />
                  </div>
                </div>

                 <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                    Repository Owner / Username <span className="text-blue-600 font-bold lowercase text-[9px]">(Optional - Auto-detected)</span>
                  </label>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="e.g. abhiuofficial (Optional)"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isConnected}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Repository Name</label>
                  <input
                    type="text"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    placeholder="e.g. attendance-sheets"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isConnected}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Git Branch Name</label>
                  <div className="relative">
                    <GitBranch className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="main"
                      className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-slate-800 font-mono focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isConnected}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">JSON Target File Path</label>
                  <div className="relative">
                    <FileCode className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={filePath}
                      onChange={(e) => setFilePath(e.target.value)}
                      placeholder="mkg_groups_hr_attendance.json"
                      className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-slate-800 font-mono focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isConnected}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                {!isConnected ? (
                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-lg font-bold flex items-center space-x-1.5 cursor-pointer disabled:opacity-50 transition"
                  >
                    {isVerifying ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Github className="w-4 h-4" />
                    )}
                    <span>Authorize & Link GitHub Repo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-2 rounded-lg font-bold flex items-center space-x-1 cursor-pointer transition text-xs"
                  >
                    <span>Disconnect Repository Connection</span>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Backup & Sync Operations Section (Disabled unless connected!) */}
          <div className={`border rounded-xl p-4 ${isConnected ? 'border-blue-150 bg-blue-50/10' : 'border-slate-200 bg-slate-50 opacity-60'}`}>
            <span className="font-bold text-slate-700 flex items-center space-x-1.5 uppercase text-[10px] tracking-wider mb-4 border-b border-slate-200 pb-2">
              <Database className="w-4 h-4 text-[#1e40af]" />
              <span>2. Backup / Restore Operations</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Back Up Panel */}
              <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center space-x-2 text-[#1e40af] font-bold">
                  <CloudUpload className="w-5 h-5 shrink-0" />
                  <span>Push Workbook to GitHub</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Commit your active local state to GitHub. Creates the JSON file or overwrites the existing copy on your selected branch.
                </p>
                
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Commit Description Message</label>
                  <input
                    type="text"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    placeholder="e.g. Backup sheets for July 2026"
                    className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-slate-700 focus:bg-white text-[10px]"
                    disabled={!isConnected}
                  />
                </div>

                <button
                  type="button"
                  onClick={handlePushToGitHub}
                  disabled={!isConnected || isPushing}
                  className="w-full bg-[#1e40af] hover:bg-[#2563eb] text-white py-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 transition text-xs"
                >
                  {isPushing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudUpload className="w-4 h-4" />
                  )}
                  <span>Commit & Push (Save to Cloud)</span>
                </button>
              </div>

              {/* Restore Panel */}
              <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-emerald-700 font-bold mb-1">
                    <CloudDownload className="w-5 h-5 shrink-0" />
                    <span>Pull Workbook from GitHub</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal mb-3">
                    Fetch the remote JSON attendance file from your repository and restore it into this browser. This resets all client-side sheets to match the GitHub version.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2.5 text-emerald-850 text-[10px] leading-relaxed flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Pulling will synchronize calendars for all employees across all 12 months.</span>
                  </div>

                  <button
                    type="button"
                    onClick={handlePullFromGitHub}
                    disabled={!isConnected || isPulling}
                    className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 transition text-xs"
                  >
                    {isPulling ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <CloudDownload className="w-4 h-4" />
                    )}
                    <span>Pull & Load Workbook (Restore)</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Sync status info footer */}
            {lastSynced && (
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                <span className="flex items-center space-x-1 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>GitHub Repository Linked & Synced</span>
                </span>
                <span>Last Sync: <strong className="font-mono text-slate-700">{lastSynced}</strong></span>
              </div>
            )}
          </div>

        </div>

        {/* Modal Actions Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="text-[10px] font-bold text-[#1e40af] uppercase tracking-wider flex items-center">
            <Github className="w-3.5 h-3.5 mr-1" />
            <span>MKG GROUPS HR ABHIU</span>
          </div>
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-1.5 rounded-lg font-bold cursor-pointer transition text-xs"
          >
            Close Settings
          </button>
        </div>

      </div>
    </div>
  );
}
