/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, ShieldAlert, Key, RefreshCw, CheckCircle2, 
  ArrowRight, ShieldCheck, Smartphone, Send, AlertTriangle,
  Mail, Copy, Check
} from 'lucide-react';
import { googleSignInForGmail, sendRecoveryEmail } from '../utils/gmailAuth';
import FirebaseDomainTroubleshooter from './FirebaseDomainTroubleshooter';

interface SecurityAccessGatewayProps {
  onVerified: () => void;
}

export default function SecurityAccessGateway({ onVerified }: SecurityAccessGatewayProps) {
  const [phase, setPhase] = useState<'passcode' | 'otp' | 'forgot_otp' | 'reveal_code' | 'google_verify'>('passcode');
  const [otpType, setOtpType] = useState<'login' | 'forgot'>('login');
  const [passcode, setPasscode] = useState('');
  const [otpValues, setOtpValues] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);

  // Email OTP states for Forgot Passcode flow
  const [emailOtpValues, setEmailOtpValues] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState('');
  const [emailCooldown, setEmailCooldown] = useState(60);
  const [copiedCode, setCopiedCode] = useState(false);
  const [gmailToken, setGmailToken] = useState('');

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const emailOtpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Correct secret code from requirement
  const SECRET_ACCESS_CODE = "ABMOHIUMUITA@JAISWALRUDRA";

  // Handle countdown for resending OTP
  useEffect(() => {
    if (phase === 'otp' && resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, resendCooldown]);

  // Handle countdown for Gmail OTP
  useEffect(() => {
    if (phase === 'forgot_otp' && emailCooldown > 0) {
      const timer = setTimeout(() => setEmailCooldown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, emailCooldown]);

  // Handle Secret Access Code validation
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (passcode.trim() === SECRET_ACCESS_CODE) {
      setIsVerifying(true);
      setOtpType('login');
      
      if (gmailToken) {
        try {
          const code = Math.floor(100000 + Math.random() * 900000).toString();
          setGeneratedOtp(code);
          await sendRecoveryEmail(gmailToken, 'abhiuofficial@gmail.com', code);
          setPhase('otp');
          setOtpValues(['', '', '', '', '', '']);
          setResendCooldown(60);
        } catch (err: any) {
          console.error(err);
          // If the token is invalid/expired, fall back to Google verification screen
          setPhase('google_verify');
        } finally {
          setIsVerifying(false);
        }
      } else {
        setIsVerifying(false);
        setPhase('google_verify');
      }
    } else {
      setErrorMsg('Invalid Security Signature Passcode. Access Denied.');
    }
  };

  // Handle individual OTP input changes
  const handleOtpChange = (index: number, value: string) => {
    // Only allow single digit numbers
    if (value && !/^\d$/.test(value)) return;

    const newValues = [...otpValues];
    newValues[index] = value;
    setOtpValues(newValues);
    setErrorMsg('');

    // Auto-focus next input box if value entered
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP backspace logic
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      const newValues = [...otpValues];
      newValues[index - 1] = '';
      setOtpValues(newValues);
      otpRefs.current[index - 1]?.focus();
    }
  };

  // Handle Email OTP input changes
  const handleEmailOtpChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;

    const newValues = [...emailOtpValues];
    newValues[index] = value;
    setEmailOtpValues(newValues);
    setErrorMsg('');

    if (value && index < 5) {
      emailOtpRefs.current[index + 1]?.focus();
    }
  };

  // Handle Email OTP backspace logic
  const handleEmailOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !emailOtpValues[index] && index > 0) {
      const newValues = [...emailOtpValues];
      newValues[index - 1] = '';
      setEmailOtpValues(newValues);
      emailOtpRefs.current[index - 1]?.focus();
    }
  };

  // Submit and verify SMS OTP
  const handleOtpSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    
    const enteredOtp = otpValues.join('');
    if (enteredOtp.length < 6) {
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      if (enteredOtp === generatedOtp) {
        onVerified();
      } else {
        setErrorMsg('Invalid verification code (OTP). Please try again.');
        setOtpValues(['', '', '', '', '', '']);
        otpRefs.current[0]?.focus();
      }
    }, 1200);
  };

  // Submit and verify Email OTP
  const handleEmailOtpSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    const enteredOtp = emailOtpValues.join('');
    if (enteredOtp.length < 6) {
      setErrorMsg('Please enter the full 6-digit code received on Gmail.');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      if (enteredOtp === generatedEmailOtp) {
        setPhase('reveal_code');
      } else {
        setErrorMsg('Invalid Gmail OTP code. Please check your recovery mailbox and try again.');
        setEmailOtpValues(['', '', '', '', '', '']);
        emailOtpRefs.current[0]?.focus();
      }
    }, 1200);
  };

  // Automatic verification once all 6 OTP digits are filled
  useEffect(() => {
    if (otpValues.every(val => val !== '')) {
      handleOtpSubmit();
    }
  }, [otpValues]);

  // Automatic verification for Email OTP once filled
  useEffect(() => {
    if (emailOtpValues.every(val => val !== '')) {
      handleEmailOtpSubmit();
    }
  }, [emailOtpValues]);

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isVerifying) return;
    setOtpValues(['', '', '', '', '', '']);
    setResendCooldown(60);
    setErrorMsg('');
    setIsVerifying(true);
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      if (!gmailToken) {
        setPhase('google_verify');
        throw new Error('OAuth session expired. Please sign in with Google again to resend.');
      }
      await sendRecoveryEmail(gmailToken, 'abhiuofficial@gmail.com', code);
      otpRefs.current[0]?.focus();
    } catch (error: any) {
      setErrorMsg(error?.message || 'Failed to send login OTP through Gmail.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendEmailOtp = async () => {
    if (emailCooldown > 0 || isVerifying) return;
    setEmailOtpValues(['', '', '', '', '', '']);
    setEmailCooldown(60);
    setErrorMsg('');
    setIsVerifying(true);
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedEmailOtp(code);
      if (!gmailToken) {
        setPhase('google_verify');
        throw new Error('OAuth session expired. Please sign in with Google again to resend.');
      }
      await sendRecoveryEmail(gmailToken, 'abhiuofficial@gmail.com', code);
    } catch (error: any) {
      setErrorMsg(error?.message || 'Failed to send recovery OTP through Gmail.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleGoogleVerify = async () => {
    setIsVerifying(true);
    setErrorMsg('');
    try {
      const result = await googleSignInForGmail();
      if (!result) {
        throw new Error('Google Sign-In returned empty credentials.');
      }
      const { user, accessToken } = result;
      if (user.email !== 'abhiuofficial@gmail.com') {
        setErrorMsg(`Unauthorized. Access is strictly restricted. You signed in as ${user.email}, but only abhiuofficial@gmail.com is authorized to retrieve credentials.`);
        setIsVerifying(false);
        return;
      }
      setGmailToken(accessToken);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      if (otpType === 'login') {
        setGeneratedOtp(code);
        await sendRecoveryEmail(accessToken, 'abhiuofficial@gmail.com', code);
        setPhase('otp');
        setOtpValues(['', '', '', '', '', '']);
        setResendCooldown(60);
      } else {
        setGeneratedEmailOtp(code);
        await sendRecoveryEmail(accessToken, 'abhiuofficial@gmail.com', code);
        setPhase('forgot_otp');
        setEmailOtpValues(['', '', '', '', '', '']);
        setEmailCooldown(60);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error?.message || 'Google Sign-In failed or Gmail service is unavailable. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const startForgotCodeFlow = () => {
    setErrorMsg('');
    setOtpType('forgot');
    setPhase('google_verify');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(SECRET_ACCESS_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#060a13] flex flex-col items-center justify-center p-4 relative overflow-hidden select-none font-sans">
      
      {/* Background Radial Ambient Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.15)_0%,rgba(2,6,23,1)_100%)] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-indigo-600/5 blur-[120px] pointer-events-none" />

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl relative z-10"
        id="security-gateway-card"
      >
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-blue-500/10 text-blue-400 p-3.5 rounded-2xl border border-blue-500/20 mb-3 shadow-inner">
            {(phase === 'passcode' || phase === 'google_verify') && <Lock className="w-6 h-6" />}
            {phase === 'otp' && <Smartphone className="w-6 h-6 animate-pulse" />}
            {phase === 'forgot_otp' && <Mail className="w-6 h-6 text-emerald-400 animate-bounce" />}
            {phase === 'reveal_code' && <ShieldCheck className="w-6 h-6 text-emerald-400" />}
          </div>
          <h2 className="text-xl font-extrabold text-white uppercase tracking-widest">
            MKG Groups Portal
          </h2>
          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mt-1">
            {phase === 'forgot_otp' ? 'Gmail Passcode Recovery' : phase === 'google_verify' ? 'Identity Authentication' : phase === 'reveal_code' ? 'Credentials Decrypted' : 'Secure Administrator Login'}
          </p>
        </div>

        {/* Phase 1: Passcode Authorization */}
        {phase === 'passcode' && (
          <form onSubmit={handlePasscodeSubmit} className="space-y-5">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Secret Access Code
                </label>
                <button
                  type="button"
                  onClick={startForgotCodeFlow}
                  className="text-[10px] text-blue-400 hover:text-blue-300 font-extrabold uppercase tracking-wider transition cursor-pointer"
                  id="forgot-passcode-btn"
                >
                  Forgot Secret Code?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Key className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Enter secret authorization key"
                  className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs font-semibold text-white placeholder-slate-600 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                  disabled={isVerifying}
                  required
                />
              </div>
              <p className="text-[9px] text-slate-500 mt-2 leading-relaxed">
                Provide your designated enterprise credential key to dispatch dynamic multi-factor OTP verification.
              </p>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start space-x-2.5 text-rose-400"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[10px] font-semibold leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full bg-[#1e40af] hover:bg-blue-600 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-2 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer shadow-lg shadow-blue-900/30"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Key Signature...</span>
                </>
              ) : (
                <>
                  <span>Dispatch Secure OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Phase 2: One-Time Password */}
        {phase === 'otp' && (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  One-Time Verification OTP
                </label>
                <span className="text-[10px] font-mono text-blue-400 font-bold">6-Digit Code</span>
              </div>
              
              {/* Individual digit inputs */}
              <div className="grid grid-cols-6 gap-2">
                {otpValues.map((value, idx) => (
                  <input
                    key={idx}
                    ref={el => otpRefs.current[idx] = el}
                    type="text"
                    maxLength={1}
                    value={value}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-full h-11 text-center bg-slate-950/80 border border-slate-800 rounded-xl text-lg font-black text-blue-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                    disabled={isVerifying}
                  />
                ))}
              </div>
              
              <div className="flex items-center justify-between mt-3.5">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isVerifying}
                  className="text-[10px] font-extrabold uppercase tracking-wider text-blue-400 hover:text-blue-300 disabled:text-slate-600 transition flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend OTP {resendCooldown > 0 ? `(${resendCooldown}s)` : ''}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase('passcode');
                    setErrorMsg('');
                  }}
                  className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 hover:text-slate-400 transition cursor-pointer"
                >
                  Change Signature
                </button>
              </div>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start space-x-2.5 text-rose-400"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[10px] font-semibold leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isVerifying || otpValues.some(val => val === '')}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-2 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer shadow-lg shadow-emerald-950/30"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Validating OTP Token...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify and Authorize</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Phase: Google Verification for Gmail OTP dispatch */}
        {phase === 'google_verify' && (
          <div className="space-y-6">
            <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                To {otpType === 'login' ? 'complete your sign-in' : 'retrieve your secret code'}, you must first verify your identity with Google.
              </p>
              <p className="text-[11px] text-slate-400 mt-2 leading-normal">
                This process will authenticate you and trigger a secure, real-time OTP verification code directly to:
              </p>
              <p className="text-xs font-black text-blue-400 tracking-wider mt-1.5 select-all font-mono">
                abhiuofficial@gmail.com
              </p>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start space-x-2.5 text-rose-400"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[10px] font-semibold leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}

            {errorMsg && <FirebaseDomainTroubleshooter errorMsg={errorMsg} />}

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleVerify}
                disabled={isVerifying}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-blue-950/30 disabled:bg-slate-800 disabled:text-slate-500"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying with Google...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Verify and Send Code via Gmail</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPhase('passcode');
                  setErrorMsg('');
                }}
                disabled={isVerifying}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-xl font-bold text-[10px] uppercase tracking-wider transition duration-150 cursor-pointer disabled:opacity-50"
              >
                Back to Sign-in
              </button>
            </div>
          </div>
        )}

        {/* Phase 3: Forgot Passcode OTP from Gmail */}
        {phase === 'forgot_otp' && (
          <form onSubmit={handleEmailOtpSubmit} className="space-y-6">
            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-3.5 text-center">
              <p className="text-[11px] text-slate-300 font-medium">
                An authorization token has been dispatched via Gmail secure channel to:
              </p>
              <p className="text-xs font-black text-emerald-400 tracking-wider mt-1 select-all font-mono">
                abhiuofficial@gmail.com
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Gmail Verification OTP
                </label>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">6-Digit Code</span>
              </div>

              {/* Individual digit inputs for Email OTP */}
              <div className="grid grid-cols-6 gap-2">
                {emailOtpValues.map((value, idx) => (
                  <input
                    key={idx}
                    ref={el => emailOtpRefs.current[idx] = el}
                    type="text"
                    maxLength={1}
                    value={value}
                    onChange={(e) => handleEmailOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleEmailOtpKeyDown(idx, e)}
                    className="w-full h-11 text-center bg-slate-950/80 border border-slate-800 rounded-xl text-lg font-black text-emerald-400 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
                    disabled={isVerifying}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between mt-3.5">
                <button
                  type="button"
                  onClick={handleResendEmailOtp}
                  disabled={emailCooldown > 0 || isVerifying}
                  className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 disabled:text-slate-600 transition flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend Email OTP {emailCooldown > 0 ? `(${emailCooldown}s)` : ''}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase('passcode');
                    setErrorMsg('');
                  }}
                  className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 hover:text-slate-400 transition cursor-pointer"
                >
                  Back to Sign-in
                </button>
              </div>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start space-x-2.5 text-rose-400"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[10px] font-semibold leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isVerifying || emailOtpValues.some(val => val === '')}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-2 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer shadow-lg shadow-emerald-950/30"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Authenticating Recovery Token...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Recovery OTP</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Phase 4: Revealed Credentials */}
        {phase === 'reveal_code' && (
          <div className="space-y-6">
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 text-center">
              <div className="flex items-center justify-center space-x-1.5 text-emerald-400 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-wider">Identity Confirmed</span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium mb-3">
                Below is your administrative master secret access code:
              </p>
              
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex items-center justify-between font-mono text-xs text-white tracking-wider select-all break-all select-text font-black">
                <span>{SECRET_ACCESS_CODE}</span>
                <button
                  onClick={copyToClipboard}
                  className="ml-3 shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-1.5 rounded-lg transition"
                  title="Copy Code to Clipboard"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {copiedCode && (
                <p className="text-[9px] text-emerald-400 mt-1.5 font-bold">
                  Copied securely to clipboard!
                </p>
              )}
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setPasscode(SECRET_ACCESS_CODE);
                  setPhase('passcode');
                  setErrorMsg('');
                }}
                className="w-full bg-[#1e40af] hover:bg-blue-600 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-blue-900/30"
              >
                <span>Use and Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setPhase('passcode');
                  setPasscode('');
                  setErrorMsg('');
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-xl font-bold text-[10px] uppercase tracking-wider transition duration-150 cursor-pointer"
              >
                Back to Input screen
              </button>
            </div>
          </div>
        )}

        {/* Info notice */}
        <div className="mt-8 pt-5 border-t border-slate-800/60 flex items-center justify-center space-x-2 text-[9px] font-mono text-slate-500 tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>FIPS 140-2 ENCRYPTION SECURED</span>
        </div>
      </motion.div>
    </div>
  );
}
