import React, { useRef, useState } from 'react';
import { ImagePlus, Lock, RotateCcw, Save, X } from 'lucide-react';
import { DEFAULT_GIFT_CONFIG, GiftConfig } from '../types/gift';

interface CustomizeDrawerProps {
  config: GiftConfig;
  onSave: (next: GiftConfig) => void;
  onLockPreview: (next: GiftConfig) => void;
  onClose: () => void;
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  config,
  onSave,
  onLockPreview,
  onClose,
}) => {
  const [draft, setDraft] = useState<GiftConfig>(config);
  const portraitInputRef = useRef<HTMLInputElement>(null);

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, portraitImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePasscodeChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    setDraft((prev) => ({ ...prev, passcode: clean }));
  };

  const buildSanitized = (): GiftConfig => ({
    ...draft,
    recipientName: draft.recipientName.trim() || 'Lallu baby 😘',
    senderName: draft.senderName.trim() || 'tera ummi',
    passcode: draft.passcode.length === 4 ? draft.passcode : '0126',
    letterGreeting:
      draft.letterGreeting.trim() || `My Dearest ${draft.recipientName.trim() || 'Lallu baby 😘'},`,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(buildSanitized());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A192C]/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Personalize Birthday Surprise"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[580px] max-h-[88vh] flex flex-col rounded-2xl bg-[#FFF9FB] border border-[#F7B8CC] shadow-[0_24px_64px_rgba(184,37,95,0.22)] overflow-hidden"
      >
        <div className="h-[3px] w-full bg-aurora-ribbon shrink-0" aria-hidden="true" />

        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F7D6E0]">
          {/* <div>
            <h2 className="font-display italic font-bold text-3xl text-[#4A192C]">
              Personalize Your Gift
            </h2>
            <p className="text-xs text-[#7A3B52] mt-0.5">
              Customize names, passcode, portrait medallion photo, and birthday note.
            </p>
          </div> */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FFE8F0] border border-[#F7B8CC] text-[#B8255F] hover:bg-[#FF5C97] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Close personalization panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#7A3B52]">Recipient Name</span>
              <input
                type="text"
                value={draft.recipientName}
                onChange={(e) => setDraft({ ...draft, recipientName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
                placeholder="Lallu baby 😘"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#7A3B52]">From (Your Name)</span>
              <input
                type="text"
                value={draft.senderName}
                onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
                placeholder="tera ummi"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#7A3B52]">4-Digit Passcode</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={draft.passcode}
                onChange={(e) => handlePasscodeChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm font-mono-tabular tracking-widest text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
                placeholder="0126"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#7A3B52]">Passcode Hint</span>
              <input
                type="text"
                value={draft.passcodeHint}
                onChange={(e) => setDraft({ ...draft, passcodeHint: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
                placeholder="The month and year we actually meet "
              />
            </label>
          </div>

          <div className="rounded-xl bg-[#FFF0F5] border border-[#F7C3D4] p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#4A192C]">3D Portrait Medallion Photo</p>
              <p className="text-xs text-[#7A3B52] mt-0.5">
                {draft.portraitImageUrl
                  ? 'Custom photo applied to the cherry-blossom 3D medallion.'
                  : 'Using cherry blossom illustrated keepsake portrait.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {draft.portraitImageUrl && (
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, portraitImageUrl: undefined })}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-[#7A3B52] hover:text-[#4A192C] cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => portraitInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#F2B5C8] text-xs font-semibold text-[#B8255F] hover:bg-[#FFE8F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#FF5C97]" aria-hidden="true" />
                Upload Photo
              </button>
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/*"
                onChange={handlePortraitUpload}
                className="hidden"
              />
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#7A3B52]">Letter Greeting</span>
            <input
              type="text"
              value={draft.letterGreeting}
              onChange={(e) => setDraft({ ...draft, letterGreeting: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#7A3B52]">Personal Birthday Letter</span>
            <textarea
              rows={5}
              value={draft.letterBody}
              onChange={(e) => setDraft({ ...draft, letterBody: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#F2C2D4] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#4A192C] focus:outline-none focus:border-[#FF5C97]"
            />
          </label>
        </div>

        <div className="px-6 py-4 bg-[#FFF0F5] border-t border-[#F7D6E0] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_GIFT_CONFIG)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A3B52] hover:text-[#4A192C] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Defaults
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const clean = buildSanitized();
                onLockPreview(clean);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#F2B5C8] bg-white text-xs font-semibold text-[#7A3B52] hover:bg-[#FFE8F0] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Lock & Preview
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#FF5C97] to-[#FF85B3] text-xs font-semibold text-white hover:brightness-105 transition-all cursor-pointer whitespace-nowrap shadow-[0_4px_14px_rgba(255,92,151,0.3)]"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
