import React from 'react';
import { Type, Contrast, RotateCcw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function SeniorSettings() {
  const { accessibility, toggleLargeText, toggleHighContrast, resetDemoData } = useApp();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="ec-card p-6">
        <h2 className="font-heading font-bold text-2xl text-ink">Accessibility & App Settings</h2>
        <p className="text-base text-ink-muted mt-1">
          Customize text size and visual contrast for comfortable reading.
        </p>
      </div>

      <div className="ec-card p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E8EFEA]">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
              <Type className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-ink">Large Text Mode</h3>
              <p className="text-sm text-ink-muted">
                Increases overall font size across buttons, cards, and forms for easier reading.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleLargeText}
            className={accessibility.largeText ? 'ec-btn-primary' : 'ec-btn-secondary'}
          >
            {accessibility.largeText ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E8EFEA]">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
              <Contrast className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-ink">High Contrast Borders</h3>
              <p className="text-sm text-ink-muted">
                Sharpens text darkness and card borders for maximum visual clarity.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleHighContrast}
            className={accessibility.highContrast ? 'ec-btn-primary' : 'ec-btn-secondary'}
          >
            {accessibility.highContrast ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FDF6E7] text-accent-dark flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-ink">Reset Frontend Demo Data</h3>
              <p className="text-sm text-ink-muted">
                Restore sample bookings, groups, medications, and alerts to their initial state.
              </p>
            </div>
          </div>
          <button type="button" onClick={resetDemoData} className="ec-btn-secondary">
            Reset Data
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-primary-50 border border-primary/20 p-4 flex items-center gap-3 text-sm text-primary-dark">
        <ShieldCheck className="w-5 h-5 shrink-0" />
        <span>All changes are automatically saved in your browser’s localStorage.</span>
      </div>
    </div>
  );
}
