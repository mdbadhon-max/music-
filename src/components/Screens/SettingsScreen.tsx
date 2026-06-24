/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, Globe, Shield, Trash2, Key, Info, CheckCircle, 
  Sparkles, ShieldCheck 
} from 'lucide-react';
import { AppSettings } from '../../types';
import { translations } from '../../utils/translations';

interface SettingsScreenProps {
  settings: AppSettings;
  lang: 'en' | 'bn';
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onClearCache: () => void;
}

export default function SettingsScreen({
  settings,
  lang,
  onUpdateSettings,
  onClearCache,
}: SettingsScreenProps) {
  const t = translations[lang];

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showPasscodeDialog, setShowPasscodeDialog] = useState(false);
  const [tempPIN, setTempPIN] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    onUpdateSettings({ theme: newTheme });
    triggerToast(lang === 'bn' ? `থিম পরিবর্তন করা হয়েছে!` : `Theme updated!`);
  };

  const handleToggleLanguage = () => {
    const newLang = settings.language === 'en' ? 'bn' : 'en';
    onUpdateSettings({ language: newLang });
    triggerToast(newLang === 'bn' ? 'ভাষা পরিবর্তন করা হয়েছে!' : 'Language updated to English!');
  };

  const handleToggleLock = () => {
    if (settings.appLock) {
      // Turn off
      onUpdateSettings({ appLock: false, lockPasscode: undefined });
      triggerToast(lang === 'bn' ? 'অ্যাপ লক বন্ধ করা হয়েছে' : 'App Lock deactivated');
    } else {
      // Show PIN configuration dialog
      setTempPIN('');
      setShowPasscodeDialog(true);
    }
  };

  const handleSavePIN = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPIN.length === 4) {
      onUpdateSettings({ appLock: true, lockPasscode: tempPIN });
      setShowPasscodeDialog(false);
      triggerToast(lang === 'bn' ? 'অ্যাপ লক সেট করা হয়েছে' : 'App Lock activated with PIN: ' + tempPIN);
    }
  };

  const handleClearCacheClick = () => {
    onClearCache();
    triggerToast(t.cleanCacheSuccess);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-12 left-1/2 transform -translate-x-1/2 z-55 px-4 py-2.5 bg-neutral-900 border border-neutral-850 text-violet-400 rounded-full text-xs font-semibold shadow-2xl flex items-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4 text-left">
        {/* Header Title */}
        <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider font-mono">
          System Preferences
        </h3>

        {/* 1. Theme Configuration Toggle */}
        <button
          onClick={handleToggleTheme}
          className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-950/30 rounded-xl border border-amber-800/20 text-amber-500">
              {settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-200">{t.theme}</h4>
              <p className="text-[10px] text-neutral-500">
                {lang === 'bn' ? 'ডার্ক মোড এবং লাইট মোড পরিবর্তন' : 'Toggle between Dark and Light mode'}
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-neutral-400 capitalize bg-neutral-800 px-3 py-1 rounded-full">
            {settings.theme}
          </div>
        </button>

        {/* 2. Language Selection Toggle */}
        <button
          onClick={handleToggleLanguage}
          className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-950/30 rounded-xl border border-blue-800/20 text-blue-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-200">{t.language}</h4>
              <p className="text-[10px] text-neutral-500">
                {lang === 'bn' ? 'ইংরেজি এবং বাংলা ভাষা নির্বাচন' : 'Switch between English and Bengali'}
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-neutral-400 uppercase bg-neutral-800 px-3 py-1 rounded-full">
            {settings.language}
          </div>
        </button>

        {/* 3. App Lock PIN Toggle */}
        <button
          onClick={handleToggleLock}
          className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-950/30 rounded-xl border border-rose-800/20 text-rose-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-200">{t.appLock}</h4>
              <p className="text-[10px] text-neutral-500">
                {lang === 'bn' ? 'অ্যাপের নিরাপত্তায় পাসকোড সেট করুন' : 'Secure the application with a 4-digit PIN'}
              </p>
            </div>
          </div>
          <div className={`text-[10px] font-bold px-3 py-1 rounded-full ${
            settings.appLock ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/30' : 'bg-neutral-800 text-neutral-400'
          }`}>
            {settings.appLock ? 'ENABLED' : 'DISABLED'}
          </div>
        </button>

        {/* 4. Cache Cleaner */}
        <button
          onClick={handleClearCacheClick}
          className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-950/30 rounded-xl border border-emerald-800/20 text-emerald-400">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-200">{t.cacheCleaner}</h4>
              <p className="text-[10px] text-neutral-500">
                {lang === 'bn' ? 'মিডিয়া ফাইল স্ক্যান ডেটা এবং সেটিংস রিসেট করুন' : 'Free up local memory and clear search records'}
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-neutral-400">
            {settings.cacheSize}
          </div>
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-neutral-900/40 border border-neutral-850 p-5 rounded-3xl space-y-3 text-left">
        <div className="flex items-center space-x-2 text-violet-400">
          <Info className="w-4 h-4" />
          <h4 className="text-xs font-bold font-sans tracking-wide">
            App Information
          </h4>
        </div>
        <p className="text-[10px] text-neutral-400 leading-relaxed">
          MediaBox Player is an offline-first high-performance Music and Video player. Supports native background audio, standard subtitle formats, sleep scheduling timers, and highly responsive sound adjustment modules.
        </p>
        <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500 pt-2 border-t border-neutral-850">
          <span>Engine Build</span>
          <span>v2.8.4 (Android Release Ready)</span>
        </div>
      </div>

      {/* App Lock Modal Dialog */}
      {showPasscodeDialog && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl w-full max-w-sm text-center space-y-4"
          >
            <Key className="w-12 h-12 text-violet-400 mx-auto" />
            <h3 className="text-sm font-bold text-neutral-100">Set 4-Digit Passcode</h3>
            <p className="text-[10px] text-neutral-400">Choose a PIN to lock files and private directories.</p>
            <form onSubmit={handleSavePIN} className="space-y-4">
              <input
                type="password"
                placeholder="PIN"
                maxLength={4}
                required
                pattern="\d{4}"
                value={tempPIN}
                onChange={(e) => setTempPIN(e.target.value.replace(/\D/g, ''))}
                className="w-28 text-center text-xl font-bold tracking-widest px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-neutral-100 outline-none focus:border-violet-600 transition-colors"
                autoFocus
              />
              <div className="flex space-x-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasscodeDialog(false)}
                  className="px-4 py-2 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={tempPIN.length !== 4}
                  className="px-4 py-2 text-xs bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl font-bold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
