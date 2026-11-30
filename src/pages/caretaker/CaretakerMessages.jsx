import React from 'react';
import { Bell, Send } from 'lucide-react';
import { GroupChatPanel } from '../../components/common/GroupChatPanel';
import { useApp } from '../../context/AppContext';

export function CaretakerMessages() {
  const { sendChatMessage, showToast } = useApp();

  const sendQuickUpdate = (label, msg) => {
    sendChatMessage('grp-1', msg);
    showToast(`${label} sent to group & family members.`);
  };

  return (
    <div className="space-y-5">
      <div className="ec-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Group Chat & Family Updates</h2>
          <p className="text-sm text-ink-muted">
            Send arrival/departure alerts, share outing photographs, and message seniors & families.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              sendQuickUpdate(
                'Arrival Update',
                'Arrival Update: Our group has reached Shri Kali Devi Mandir safely! Everyone is comfortable.'
              )
            }
            className="ec-btn-primary text-xs py-2 px-3.5"
          >
            <Bell className="w-4 h-4" /> Send Arrival Update
          </button>
          <button
            type="button"
            onClick={() =>
              sendQuickUpdate(
                'Departure Update',
                'Departure Update: Outing completed happily. Starting drop-off route home now.'
              )
            }
            className="ec-btn-secondary text-xs py-2 px-3.5"
          >
            <Send className="w-4 h-4" /> Send Departure Update
          </button>
        </div>
      </div>

      <GroupChatPanel />
    </div>
  );
}
