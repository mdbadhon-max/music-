/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Bell, Disc, Smartphone } from 'lucide-react';
import { AppPermissions } from '../types';
import { translations } from '../utils/translations';

interface PermissionDialogsProps {
  permissions: AppPermissions;
  onGrant: (key: keyof AppPermissions) => void;
  lang: 'en' | 'bn';
}

export default function PermissionDialogs({ permissions, onGrant, lang }: PermissionDialogsProps) {
  const t = translations[lang];

  // Find the first permission that is still in 'prompt' state
  const pendingPermission = (Object.keys(permissions) as Array<keyof AppPermissions>).find(
    (key) => permissions[key] === 'prompt'
  );

  if (!pendingPermission) return null;

  const content = {
    media: {
      title: t.permissionRequest,
      desc: t.mediaPermissionMsg,
      icon: <Disc className="w-12 h-12 text-violet-500" />,
    },
    notification: {
      title: t.permissionRequest,
      desc: t.notificationPermissionMsg,
      icon: <Bell className="w-12 h-12 text-emerald-500" />,
    },
    backgroundPlayback: {
      title: t.permissionRequest,
      desc: 'Allow MediaBox Player to continue audio streams in the background when the tab/screen is closed.',
      icon: <Smartphone className="w-12 h-12 text-blue-500" />,
    },
  }[pendingPermission];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-md overflow-hidden bg-neutral-900 rounded-3xl border border-neutral-800 shadow-2xl p-6"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-neutral-800/80 rounded-full border border-neutral-700/50">
              {content.icon}
            </div>

            <h3 className="text-xl font-semibold text-neutral-100 font-sans tracking-tight">
              {content.title}
            </h3>

            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              {content.desc}
            </p>

            <div className="flex w-full space-x-3 pt-4">
              <button
                onClick={() => onGrant(pendingPermission)}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-2xl transition-all duration-200 active:scale-98 shadow-lg shadow-violet-500/10 cursor-pointer"
              >
                {t.grant}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
