import React, { useState } from 'react';
import { Send, Image as ImageIcon, CheckCheck, Users, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from './UI';
import { ActivityIllustration } from '../../utils/illustrations';

export function GroupChatPanel({ defaultGroupId }) {
  const { groups, messages, sendChatMessage, caretakers, currentUser } = useApp();
  const [selectedGroupId, setSelectedGroupId] = useState(defaultGroupId || groups[0]?.id || 'grp-1');
  const [text, setText] = useState('');

  const activeGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];
  const groupMessages = messages.filter((m) => m.groupId === activeGroup?.id);
  const caretaker = caretakers.find((c) => c.id === activeGroup?.caretakerId);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeGroup) return;
    sendChatMessage(activeGroup.id, text);
    setText('');
  };

  const handleSendPhoto = () => {
    if (!activeGroup) return;
    sendChatMessage(
      activeGroup.id,
      `Shared a group outing photo from ${activeGroup.activityTitle}! Everyone is smiling and doing great.`,
      'outing-photo'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Group list & Members */}
      <div className="lg:col-span-4 space-y-4">
        <div className="ec-card p-4">
          <h3 className="font-bold text-ink text-base mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" /> Active Group Chats
          </h3>
          <div className="space-y-2">
            {groups.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroupId(grp.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  grp.id === activeGroup?.id
                    ? 'bg-primary-50 border-primary text-ink'
                    : 'bg-white border-[#E3EBE6] hover:bg-[#FAFDFB] text-ink'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm truncate">{grp.name}</p>
                  <StatusBadge status={grp.status} />
                </div>
                <p className="text-xs text-ink-muted mt-1 truncate">{grp.activityTitle}</p>
              </button>
            ))}
          </div>
        </div>

        {activeGroup && (
          <div className="ec-card p-4">
            <h4 className="font-bold text-ink text-sm mb-3">
              Members ({activeGroup.members.length}) & Caretaker
            </h4>
            {caretaker && (
              <div className="mb-3 p-3 rounded-xl bg-primary-50 border border-primary/20 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-primary">{caretaker.name}</p>
                  <p className="text-xs text-ink-muted">Assigned NGO Caretaker</p>
                </div>
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
            )}
            <ul className="space-y-2 text-sm">
              {activeGroup.members.map((m) => (
                <li key={m.seniorId} className="flex items-center justify-between py-1.5 border-b border-[#F0F4F2] last:border-none">
                  <span className="font-medium text-ink">{m.name}</span>
                  <span className="text-xs text-ink-muted">{m.neighborhood}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Right: Chat Window */}
      <div className="lg:col-span-8 ec-card flex flex-col min-h-[480px] max-h-[640px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3EBE6] bg-[#FAFDFB] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-ink">{activeGroup?.name || 'Group Chat'}</h3>
            <p className="text-xs text-ink-muted">
              {activeGroup?.activityTitle} • Caretaker: {caretaker?.name || 'Assigned'}
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-50 text-primary">
            Verified Group Channel
          </span>
        </div>

        <div className="flex-1 p-5 space-y-4 overflow-y-auto bg-[#F7F9F6]">
          {groupMessages.length === 0 ? (
            <p className="text-center text-sm text-ink-muted py-12">
              No messages yet in this group. Say hello to start the conversation!
            </p>
          ) : (
            groupMessages.map((msg) => {
              const isMine = msg.senderId === currentUser?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-xs font-semibold text-ink-muted mb-1 px-1">
                    {msg.senderName}
                  </span>
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-xs ${
                      isMine
                        ? 'bg-primary text-white rounded-br-sm'
                        : msg.senderRole === 'caretaker'
                        ? 'bg-white border-2 border-secondary/50 text-ink rounded-bl-sm'
                        : 'bg-white border border-[#E3EBE6] text-ink rounded-bl-sm'
                    }`}
                  >
                    {msg.imageTag && (
                      <div className="mb-2.5 rounded-xl overflow-hidden border border-black/10 bg-[#FAFDFB]">
                        <ActivityIllustration imageKey="park" className="w-full h-32" />
                        <p className="text-[11px] px-2.5 py-1 text-ink-muted bg-white">
                          Simulated Outing Photo Update
                        </p>
                      </div>
                    )}
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <div
                      className={`mt-1.5 flex items-center justify-end gap-1.5 text-[11px] ${
                        isMine ? 'text-white/80' : 'text-ink-light'
                      }`}
                    >
                      <span>{msg.time}</span>
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Read</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#E3EBE6] flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSendPhoto}
            title="Share simulated group outing photo"
            className="ec-btn-secondary px-3.5 py-3 text-sm"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Share Photo</span>
          </button>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a warm message to your group..."
            className="ec-input flex-1"
          />
          <button type="submit" className="ec-btn-primary px-5 py-3">
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
