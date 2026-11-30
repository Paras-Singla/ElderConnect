import React from 'react';
import { GroupChatPanel } from '../../components/common/GroupChatPanel';

export function SeniorMessages() {
  return (
    <div className="space-y-5">
      <div className="ec-card p-5">
        <h2 className="font-heading font-bold text-2xl text-ink">Group Chat & Updates</h2>
        <p className="text-base text-ink-muted">
          Stay in touch with your outing peers and assigned NGO caretaker.
        </p>
      </div>
      <GroupChatPanel />
    </div>
  );
}
