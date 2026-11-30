import React from 'react';
import { GroupChatPanel } from '../../components/common/GroupChatPanel';

export function FamilyMessages() {
  return (
    <div className="space-y-5">
      <div className="ec-card p-5">
        <h2 className="font-heading font-bold text-2xl text-ink">Caretaker & Group Communication</h2>
        <p className="text-sm text-ink-muted">
          Chat directly with assigned caretakers and receive live photo updates from the outing.
        </p>
      </div>
      <GroupChatPanel />
    </div>
  );
}
