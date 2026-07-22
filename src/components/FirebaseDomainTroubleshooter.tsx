import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Copy, Check, ExternalLink, HelpCircle, Layers } from 'lucide-react';

interface FirebaseDomainTroubleshooterProps {
  errorMsg: string;
}

export default function FirebaseDomainTroubleshooter({ errorMsg }: FirebaseDomainTroubleshooterProps) {
  const [copied, setCopied] = useState(false);
  const currentDomain = window.location.hostname;

  // Only show the troubleshooter if the error is related to an unauthorized domain
  const isUnauthorizedDomainError = 
    errorMsg.toLowerCase().includes('unauthorized-domain') || 
    errorMsg.toLowerCase().includes('unauthorized domain');

  if (!isUnauthorizedDomainError) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentDomain);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-4 bg-slate-950/90 border-2 border-amber-500/30 rounded-2xl p-5 text-left text-slate-300 shadow-xl overflow-hidden relative"
      id="firebase-domain-troubleshooter"
    >
      {/* Visual Accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700" />

      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <ShieldAlert className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
            Domain Authorization Needed
          </h4>
          <p className="text-[10px] text-slate-400 font-medium">
            Firebase has blocked this request because the domain is unauthorized.
          </p>
        </div>
      </div>

      {/* Domain Copy Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 mb-4 flex items-center justify-between">
        <div className="overflow-hidden mr-2">
          <span className="block text-[8px] uppercase font-bold text-slate-500 tracking-wider">
            Your Current Domain
          </span>
          <span className="text-xs font-mono font-black text-white block truncate select-all">
            {currentDomain}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-2 rounded-lg transition-all border border-slate-700/80 cursor-pointer flex items-center space-x-1"
          title="Copy Domain Name"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="text-[9px] font-bold uppercase tracking-wider px-0.5">
            {copied ? 'Copied' : 'Copy'}
          </span>
        </button>
      </div>

      {/* Steps List */}
      <div className="space-y-3.5 text-[11px] leading-relaxed">
        <h5 className="font-extrabold text-[10px] uppercase text-slate-400 tracking-wider flex items-center space-x-1.5">
          <Layers className="w-3 h-3 text-amber-500" />
          <span>Follow these steps to fix:</span>
        </h5>
        
        <ol className="space-y-2.5 pl-1">
          <li className="flex items-start space-x-2">
            <span className="flex items-center justify-center bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-md w-4 h-4 text-[9px] shrink-0 mt-0.5">1</span>
            <span>
              Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 font-bold inline-flex items-center space-x-0.5 underline">
                <span>Firebase Console</span>
                <ExternalLink className="w-2.5 h-2.5 inline shrink-0" />
              </a> and select your project.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="flex items-center justify-center bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-md w-4 h-4 text-[9px] shrink-0 mt-0.5">2</span>
            <span>
              Click on <b className="text-slate-100">Authentication</b> in the left navigation panel.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="flex items-center justify-center bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-md w-4 h-4 text-[9px] shrink-0 mt-0.5">3</span>
            <span>
              Select the <b className="text-slate-100">Settings</b> tab at the top of the authentication screen.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="flex items-center justify-center bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-md w-4 h-4 text-[9px] shrink-0 mt-0.5">4</span>
            <span>
              In the settings menu, click on <b className="text-slate-100">Authorized domains</b>.
            </span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="flex items-center justify-center bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-md w-4 h-4 text-[9px] shrink-0 mt-0.5">5</span>
            <span>
              Click <b className="text-amber-400">Add domain</b>, paste the copied domain <code className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-white font-mono font-bold text-[10px]">{currentDomain}</code>, and click <b className="text-slate-100">Add</b>.
            </span>
          </li>
        </ol>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-500 font-medium">
        <span className="flex items-center space-x-1">
          <HelpCircle className="w-3 h-3 text-slate-400" />
          <span>Need help? Check your network console.</span>
        </span>
        <span className="text-[9px] font-mono text-amber-500/70">Error: unauthorized-domain</span>
      </div>
    </motion.div>
  );
}
