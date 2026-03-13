'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle, X, Search, Plus, Image as ImageIcon,
  Paperclip, Send, ChevronLeft, ChevronRight, User as UserIcon,
  Users, Info, MoreVertical, Edit2, Trash2, LogOut, Camera, Mic, Square, UserPlus, UserMinus
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { ChatConversation, ChatMessage, User } from '@/types';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { WhatsAppAudioPlayer } from './WhatsAppAudioPlayer';
import './ChatWidget.css';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export default function ChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConv, setActiveConv] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [participants, setParticipants] = useState<User[]>([]);

  // Create / Edit Group
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupAvatar, setNewGroupAvatar] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Group Management
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [isEditingGroup, setIsEditingGroup] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [memberToAdd, setMemberToAdd] = useState('');

  // Attachments & Replies
  const [attachmentPreview, setAttachmentPreview] = useState<{ url: string, name: string, type: string, isAudio?: boolean } | null>(null);
  const [replyToMessage, setReplyToMessage] = useState<ChatMessage | null>(null);

  // Audio Recording Hook
  const { isRecording, recordingTime, audioBlob, audioUrl, startRecording, stopRecording, cancelRecording, clearAudio } = useAudioRecorder();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync hook state to attachment preview
  useEffect(() => {
    if (audioBlob && audioUrl) {
      setAttachmentPreview({
        url: audioUrl,
        name: `VoiceNote_${new Date().toISOString().slice(11,19).replace(/:/g,'-')}.webm`,
        type: 'audio/webm',
        isAudio: true
      });
    }
  }, [audioBlob, audioUrl]);

  useEffect(() => {
    if (isOpen && user) {
      loadConversations();
      loadParticipants();
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (activeConv) {
      loadMessages(activeConv.id);
      setShowGroupInfo(false);
      setAttachmentPreview(null);
    }
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, attachmentPreview]);

  const loadConversations = async () => {
    const dp = getDataProvider();
    const convs = await dp.getConversations({ user_id: user?.id });
    setConversations(convs);
  };

  const loadParticipants = async () => {
    const dp = getDataProvider();
    const allUsers = await dp.getUsers();
    setParticipants(allUsers.filter(u => u.id !== user?.id));
  };

  const loadMessages = async (convId: string) => {
    const dp = getDataProvider();
    const msgs = await dp.getMessages(convId);
    setMessages(msgs);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!newMessage.trim() && !attachmentPreview) || !activeConv || !user) return;

    if (isRecording) {
      stopRecording();
      // Need to wait for blob to process before sending, so we just stop it here.
      // The user will see the attachment preview and click send again.
      return;
    }

    const dp = getDataProvider();

    // If it's an audio note, we should ideally upload it via a special method.
    // For now, we will map it like any other attachment.
    let attUrl = attachmentPreview?.url;
    let attName = attachmentPreview?.name;
    let attType = attachmentPreview?.type;

    const res = await dp.sendMessage({
      conversation_id: activeConv.id,
      sender_id: user.id,
      content: newMessage.trim() || undefined,
      attachment_url: attUrl,
      attachment_name: attName,
      attachment_type: attType,
      reply_to_id: replyToMessage?.id
    });

    if (res.success) {
      setNewMessage('');
      setAttachmentPreview(null);
      setReplyToMessage(null);
      clearAudio();
      loadConversations();
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupTitle.trim() || selectedUsers.length === 0 || !user) return;

    const dp = getDataProvider();
    const res = await dp.createGroupConversation({
      title: newGroupTitle.trim(),
      avatar_url: newGroupAvatar,
      participants: [...selectedUsers, user.id],
      created_by: user.id,
    });

    if (res.success && res.data) {
      setIsCreatingGroup(false);
      setNewGroupTitle('');
      setNewGroupAvatar('');
      setSelectedUsers([]);
      loadConversations();
      setActiveConv(res.data);
    }
  };

  const handleUpdateGroup = async () => {
    if (!activeConv || !newGroupTitle.trim()) return;
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(activeConv.id, {
      title: newGroupTitle.trim(),
      avatar_url: newGroupAvatar,
      participants: activeConv.participants, // Keep the same or add a feature to modify
    });
    if (res.success && res.data) {
      setActiveConv(null);
      setIsCreatingGroup(false);
      setReplyToMessage(null);
      loadConversations();
    }
  };

  const handleReplyMessage = (msg: ChatMessage) => {
    setReplyToMessage(msg);
  };

  const handleDeleteMessage = async (msgId: string) => {
    const dp = getDataProvider();
    const res = await dp.deleteMessage(msgId);
    if (res.success && activeConv) {
      loadMessages(activeConv.id);
    }
  };

  const handleDeleteGroup = async () => {
    if (!activeConv) return;
    const dp = getDataProvider();
    await dp.deleteGroupConversation(activeConv.id);
    setActiveConv(null);
    setShowGroupInfo(false);
    setShowDeleteConfirm(false);
    loadConversations();
  };

  const handleLeaveGroup = async () => {
    if (!activeConv || !user) return;
    const newParticipants = activeConv.participants.filter(id => id !== user.id);
    const dp = getDataProvider();
    await dp.updateGroupConversation(activeConv.id, { participants: newParticipants });
    setActiveConv(null);
    setShowGroupInfo(false);
    loadConversations();
  };

  const handleAddMember = async () => {
    if (!activeConv || !memberToAdd) return;
    if (activeConv.participants.includes(memberToAdd)) return;

    const newParticipants = [...activeConv.participants, memberToAdd];
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(activeConv.id, { participants: newParticipants });

    if (res.success && res.data) {
      setActiveConv(res.data);
      setIsAddingMember(false);
      setMemberToAdd('');
      loadConversations();
    }
  };

  const confirmRemoveMember = (memberId: string) => {
    setMemberToRemove(memberId);
    setShowRemoveConfirm(true);
  };

  const executeRemoveMember = async () => {
    if (!activeConv || !memberToRemove) return;
    // Cannot remove oneself using this function (use leave instead)
    if (memberToRemove === user?.id) return;

    const newParticipants = activeConv.participants.filter(id => id !== memberToRemove);
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(activeConv.id, { participants: newParticipants });

    if (res.success && res.data) {
      setActiveConv(res.data);
      setShowRemoveConfirm(false);
      setMemberToRemove(null);
      loadConversations();
    }
  };

  // --- File Handlers ---
  const handleFileUploadClick = () => fileInputRef.current?.click();
  const handleImageUploadClick = () => imageInputRef.current?.click();
  const handleAvatarUploadClick = () => avatarInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      setAttachmentPreview({ url: base64, name: file.name, type: file.type });
    } catch (err) {
      console.error(err);
    }
    // reset
    if (e.target) e.target.value = '';
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      setNewGroupAvatar(base64);
    } catch (err) {
      console.error(err);
    }
    if (e.target) e.target.value = '';
  };

  // --- Display Helpers ---
  const getConvName = (conv: ChatConversation) => {
    if (conv.type === 'group') return conv.title || 'مجموعة';
    const otherUserId = conv.participants.find(id => id !== user?.id);
    const otherUser = participants.find(p => p.id === otherUserId);
    return otherUser?.full_name || 'مستخدم مجهول';
  };

  const getConvAvatar = (conv: ChatConversation) => {
    if (conv.avatar_url) return <img src={conv.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />;
    if (conv.type === 'group') return <Users size={18} />;

    const otherUserId = conv.participants.find(id => id !== user?.id);
    const otherUser = participants.find(p => p.id === otherUserId);
    if (otherUser?.avatar_url) return <img src={otherUser.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />;

    return <UserIcon size={18} />;
  };

  // Extract all media/files for the active group
  const groupMedia = messages.filter(m => m.attachment_url);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const unreadCount = conversations.reduce((acc, conv) => {
    if (conv.last_message && !conv.last_message.is_read && conv.last_message.sender_id !== user?.id) {
      return acc + 1;
    }
    return acc;
  }, 0);

  if (!user) return null;

  return (
    <div className="chat-widget-container">
      {isOpen && (
        <div className="chat-window shadow-2xl flex flex-col relative">
          {/* ----- CREATE GROUP ----- */}
          {isCreatingGroup ? (
            <>
              <div className="chat-header">
                <div className="flex items-center gap-3">
                  <button className="btn btn-ghost btn-icon p-1" onClick={() => { setIsCreatingGroup(false); setNewGroupAvatar(''); }}>
                    <ChevronRight size={20} />
                  </button>
                  <h3 className="font-bold">إنشاء مجموعة جديدة</h3>
                </div>
              </div>
              <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
                {/* Group Avatar Upload */}
                <div className="flex flex-col items-center gap-2 relative group mb-2">
                  <div className="w-20 h-20 rounded-full border-2 border-dashed border-light flex items-center justify-center bg-surface-hover overflow-hidden relative">
                    {newGroupAvatar ? (
                      <img src={newGroupAvatar} alt="group avatar" className="w-full h-full object-cover" />
                    ) : (
                      <Users size={32} className="text-secondary" />
                    )}
                    <button
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white"
                      onClick={handleAvatarUploadClick}
                    >
                      <Camera size={20} />
                    </button>
                  </div>
                  <span className="text-xs font-semibold text-brand cursor-pointer" onClick={handleAvatarUploadClick}>تعيين صورة</span>
                  <input type="file" accept="image/*" ref={avatarInputRef} className="hidden" onChange={handleAvatarChange} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-secondary">اسم المجموعة <span className="text-error">*</span></label>
                  <input
                    type="text"
                    className="input"
                    placeholder="مثل: فريق التسويق..."
                    value={newGroupTitle}
                    onChange={e => setNewGroupTitle(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                  <label className="text-sm font-semibold text-secondary">إضافة أعضاء <span className="text-error">*</span></label>
                  <div className="flex flex-col gap-2 overflow-y-auto pr-1 flex-1">
                    {participants.map(p => (
                      <label key={p.id} className="flex items-center gap-3 p-2 bg-surface-hover rounded-lg cursor-pointer border border-transparent hover:border-brand-200 transition-colors">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={selectedUsers.includes(p.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedUsers([...selectedUsers, p.id]);
                            else setSelectedUsers(selectedUsers.filter(id => id !== p.id));
                          }}
                        />
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-bold overflow-hidden">
                            {p.avatar_url ? <img src={p.avatar_url} alt="" className="w-full h-full object-cover" /> : p.full_name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold">{p.full_name}</div>
                            <div className="text-xs text-secondary">{p.job_title}</div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-light mt-auto bg-surface-card">
                <button
                  className="btn btn-primary w-full justify-center"
                  disabled={!newGroupTitle.trim() || selectedUsers.length === 0}
                  onClick={handleCreateGroup}
                >
                  إنشاء وبدء المحادثة
                </button>
              </div>
            </>
          ) : activeConv ? (
            // ----- ROOM VIEW -----
            showGroupInfo ? (
              // >>> Group Info Sidebar/Overlay <<<
              <div className="flex flex-col h-full bg-surface-card absolute inset-0 z-20 animate-fade-in">
                <div className="chat-header">
                  <div className="flex items-center gap-3">
                    <button className="btn btn-ghost btn-icon p-1" onClick={() => {setShowGroupInfo(false); setIsEditingGroup(false);}}>
                      <ChevronRight size={20} />
                    </button>
                    <h3 className="font-bold">معلومات المجموعة</h3>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
                  {/* Avatar & Title */}
                  <div className="flex flex-col items-center text-center gap-3 pt-4">
                    <div className="w-24 h-24 rounded-full border border-light flex items-center justify-center bg-surface-hover overflow-hidden relative group">
                      {isEditingGroup ? (
                        <>
                          {newGroupAvatar ? (
                            <img src={newGroupAvatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            getConvAvatar(activeConv)
                          )}
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer text-white" onClick={handleAvatarUploadClick}>
                            <Camera size={24} />
                          </div>
                        </>
                      ) : (
                        getConvAvatar(activeConv)
                      )}
                      <input type="file" accept="image/*" ref={avatarInputRef} className="hidden" onChange={handleAvatarChange} />
                    </div>

                    {isEditingGroup ? (
                      <div className="w-full">
                        <input className="input text-center font-bold text-lg mb-2" value={newGroupTitle} onChange={e => setNewGroupTitle(e.target.value)} />
                        <div className="flex gap-2 justify-center">
                          <button className="btn btn-sm btn-ghost" onClick={() => setIsEditingGroup(false)}>إلغاء</button>
                          <button className="btn btn-sm btn-primary" onClick={handleUpdateGroup}>حفظ</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                          {getConvName(activeConv)}
                          {activeConv.created_by === user.id && (
                            <button className="text-secondary hover:text-brand" onClick={() => { setIsEditingGroup(true); setNewGroupTitle(activeConv.title || ''); setNewGroupAvatar(activeConv.avatar_url || ''); }}>
                              <Edit2 size={14} />
                            </button>
                          )}
                        </h2>
                        <p className="text-sm text-secondary mt-1">{activeConv.participants.length} عضو</p>
                      </div>
                    )}
                  </div>

                  {/* Media Gallery */}
                  <div>
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                      <ImageIcon size={16} className="text-brand" />
                      الوسائط والمستندات ({groupMedia.length})
                    </h4>
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                      {groupMedia.length === 0 ? (
                        <span className="text-xs text-secondary">لا توجد وسائط...</span>
                      ) : (
                        groupMedia.map(m => (
                          <div key={m.id} className="w-16 h-16 rounded-lg bg-surface-hover border border-light flex-shrink-0 overflow-hidden flex items-center justify-center cursor-pointer hover:border-brand-300">
                             {m.attachment_type?.startsWith('image') ? (
                               <img src={m.attachment_url} alt="" className="w-full h-full object-cover" />
                             ) : m.attachment_type?.startsWith('audio') ? (
                               <div className="flex flex-col items-center justify-center text-secondary gap-1">
                                 <Mic size={16} />
                                 <span className="text-[10px] truncate w-14 text-center">صوت</span>
                               </div>
                             ) : (
                               <div className="flex flex-col items-center justify-center text-secondary gap-1">
                                 <Paperclip size={16} />
                                 <span className="text-[10px] truncate w-14 text-center">{m.attachment_name?.split('.').pop()?.toUpperCase()}</span>
                               </div>
                             )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Members List */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm text-secondary">الأعضاء</h4>
                      {activeConv.type === 'group' && activeConv.created_by === user.id && !isAddingMember && (
                        <button className="btn btn-ghost btn-sm text-brand p-1 h-auto min-h-0" onClick={() => setIsAddingMember(true)}>
                          <UserPlus size={16} /> إضافة عضو
                        </button>
                      )}
                    </div>

                    {isAddingMember && (
                      <div className="mb-4 p-3 bg-surface border border-brand-200 rounded-lg animate-fade-in relative">
                        <button className="absolute top-2 right-2 text-secondary hover:text-error" onClick={() => setIsAddingMember(false)}>
                          <X size={14} />
                        </button>
                        <h5 className="text-xs font-bold mb-2">إضافة عضو جديد</h5>
                        <select
                          className="input input-sm mb-2"
                          value={memberToAdd}
                          onChange={e => setMemberToAdd(e.target.value)}
                        >
                          <option value="">اختر موظفاً...</option>
                          {participants.filter(p => !activeConv.participants.includes(p.id)).map(p => (
                            <option key={p.id} value={p.id}>{p.full_name} ({p.job_title})</option>
                          ))}
                        </select>
                        <button
                          className="btn btn-primary btn-sm w-full"
                          disabled={!memberToAdd}
                          onClick={handleAddMember}
                        >
                          إضافة
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      {activeConv.participants.map(pid => {
                        const pUser = pid === user.id ? user : participants.find(p => p.id === pid);
                        if (!pUser) return null;
                        return (
                          <div key={pid} className="flex items-center gap-3 p-2 hover:bg-surface-hover rounded-lg group">
                            <div className="w-8 h-8 rounded-full bg-surface border border-light flex items-center justify-center overflow-hidden font-bold text-xs">
                              {pUser.avatar_url ? <img src={pUser.avatar_url} alt="" className="w-full h-full object-cover" /> : pUser.full_name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-bold">{pid === user.id ? 'أنت' : pUser.full_name}</div>
                            </div>
                            {pid === activeConv.created_by && <span className="badge badge-success text-[10px]">مشرف</span>}
                            {activeConv.created_by === user?.id && pid !== user?.id && (
                              <button
                                className="text-secondary hover:text-error opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                title="إزالة العضو"
                                onClick={() => confirmRemoveMember(pid)}
                              >
                                <UserMinus size={14} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-light pb-4">
                    {activeConv.type === 'group' && activeConv.participants.includes(user.id) && (
                      <button className="flex items-center gap-3 p-3 text-error hover:bg-error/10 font-bold rounded-lg text-sm transition-colors" onClick={handleLeaveGroup}>
                        <LogOut size={18} /> الخروج من المجموعة
                      </button>
                    )}
                    {activeConv.created_by === user.id && (
                      <button className="flex items-center gap-3 p-3 text-error hover:bg-error/10 font-bold rounded-lg text-sm transition-colors" onClick={() => setShowDeleteConfirm(true)}>
                        <Trash2 size={18} /> حذف المجموعة نهائياً
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // >>> Chat Room Area <<<
              <>
                <div className="chat-room-header" onClick={() => setShowGroupInfo(true)} style={{cursor: 'pointer'}}>
                  <button className="btn btn-ghost btn-icon p-1" onClick={(e) => { e.stopPropagation(); setActiveConv(null); }}>
                    <ChevronRight size={20} />
                  </button>
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-surface border border-light flex items-center justify-center text-primary overflow-hidden shadow-sm">
                      {getConvAvatar(activeConv)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm leading-none mb-1">{getConvName(activeConv)}</h3>
                      <span className="text-xs text-secondary">{activeConv.type === 'group' ? `${activeConv.participants.length} أعضاء` : 'متصل الآن'}</span>
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-icon p-1 text-secondary">
                    <Info size={18} />
                  </button>
                </div>

                <div className="chat-messages-area custom-scrollbar pb-6 relative">
                  {/* Chat Info Background */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none z-0">
                    <MessageCircle size={120} />
                  </div>

                  <div className="relative z-10 flex flex-col gap-3">
                    {messages.map(msg => {
                      const isMine = msg.sender_id === user.id;
                      const sender = isMine ? user : participants.find(p => p.id === msg.sender_id);
                      const repliedMsg = msg.reply_to_id ? messages.find(m => m.id === msg.reply_to_id) : null;
                      const repliedMsgSender = repliedMsg ? (repliedMsg.sender_id === user.id ? 'أنت' : participants.find(p => p.id === repliedMsg.sender_id)?.full_name) : 'رسالة';

                      return (
                        <div key={msg.id} className={`chat-bubble group relative ${isMine ? 'sent' : 'received'} ${msg.is_deleted ? 'opacity-60 italic' : ''}`}>
                          {/* Options Menu on Hover */}
                          <div className={`absolute top-1/2 -translate-y-1/2 ${isMine ? 'left-0 -translate-x-full pr-2' : 'right-0 translate-x-full pl-2'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 z-10`}>
                            {!msg.is_deleted && (
                              <button className="p-1.5 bg-surface rounded-full shadow-sm text-secondary hover:text-brand hover:bg-surface-hover transition-colors" title="رد" onClick={() => handleReplyMessage(msg)}>
                                <MessageCircle size={14} />
                              </button>
                            )}
                            {isMine && !msg.is_deleted && (
                              <button className="p-1.5 bg-surface rounded-full shadow-sm text-secondary hover:text-error hover:bg-surface-hover transition-colors" title="حذف" onClick={() => handleDeleteMessage(msg.id)}>
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>

                          {!isMine && activeConv.type === 'group' && !msg.is_deleted && (
                            <div className="text-xs font-bold mb-1 opacity-80 flex items-center gap-1" style={{ color: 'var(--brand-300)' }}>
                              {sender?.full_name.split(' ')[0]}
                              {sender?.id === activeConv.created_by && <span className="text-[9px] bg-brand-600/20 px-1 rounded">مشرف</span>}
                            </div>
                          )}

                          {msg.reply_to_id && repliedMsg && !msg.is_deleted && (
                            <div className="text-xs bg-black/10 dark:bg-white/10 p-2 rounded mb-2 border-r-2 border-white/50 cursor-pointer hover:bg-black/20 text-right overflow-hidden">
                              <div className="font-bold mb-1">{repliedMsgSender}</div>
                              <div className="line-clamp-1 opacity-80">{repliedMsg.is_deleted ? 'تم حذف هذه الرسالة' : (repliedMsg.content || 'مرفق')}</div>
                            </div>
                          )}

                          {msg.attachment_url && !msg.is_deleted && (
                            <div className="mb-2 max-w-full rounded overflow-hidden border border-white/10 group relative mt-1">
                              {msg.attachment_type?.startsWith('image') ? (
                                <a href={msg.attachment_url} target="_blank" rel="noreferrer">
                                  <img src={msg.attachment_url} alt="attachment" className="max-w-[200px] h-auto rounded cursor-pointer hover:opacity-90" />
                                </a>
                              ) : msg.attachment_type?.startsWith('audio') ? (
                                <WhatsAppAudioPlayer src={msg.attachment_url} isSender={isMine} />
                              ) : (
                                <a href={msg.attachment_url} download={msg.attachment_name} className={`flex items-center gap-2 p-3 text-sm transition-colors rounded ${isMine ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-surface hover:bg-surface-hover text-primary'}`}>
                                  <Paperclip size={16} className="opacity-70" />
                                  <span className="underline decoration-dashed">{msg.attachment_name || 'ملف مرفق'}</span>
                                </a>
                              )}
                            </div>
                          )}
                          
                          <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                          
                          <div className="chat-bubble-time">
                            {new Date(msg.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                            {isMine && (
                              <span className={msg.is_read ? 'text-blue-300' : 'opacity-40'}>✓✓</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {attachmentPreview && (
                    <div className="mt-4 p-3 bg-surface-hover/80 backdrop-blur-sm border border-brand-400/30 rounded-lg flex items-center gap-3 animate-fade-in relative z-10 w-[80%] ml-auto">
                      <button className="absolute -top-2 -right-2 bg-error text-white rounded-full p-1 shadow-md hover:scale-110 active:scale-95 transition-all" onClick={() => {
                        setAttachmentPreview(null);
                        clearAudio();
                      }}>
                        <X size={12} />
                      </button>
                      <div className="w-12 h-12 bg-surface rounded flex items-center justify-center overflow-hidden">
                         {attachmentPreview.type.startsWith('image') ? (
                           <img src={attachmentPreview.url} alt="" className="w-full h-full object-cover" />
                         ) : attachmentPreview.type.startsWith('audio') ? (
                           <Mic size={20} className="text-brand animate-pulse" />
                         ) : (
                           <Paperclip size={20} className="text-secondary" />
                         )}
                      </div>
                      <div className="flex-1 min-w-0">
                        {attachmentPreview.type.startsWith('audio') ? (
                          <audio controls src={attachmentPreview.url} className="h-8 w-full outline-none" />
                        ) : (
                          <>
                            <div className="text-sm font-semibold truncate" dir="ltr">{attachmentPreview.name}</div>
                            <div className="text-xs text-secondary">سيتم إرفاق هذا الملف...</div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} className="h-1" />
                </div>

                {replyToMessage && (
                  <div className="px-4 py-2 bg-brand/5 border-r-2 border-brand text-sm flex items-center justify-between animate-fade-in relative z-10 rounded-tl-xl rounded-tr-xl">
                    <div className="overflow-hidden">
                      <div className="font-bold text-brand text-xs mb-1">
                        الرد على {replyToMessage.sender_id === user?.id ? 'نفسك' : (participants.find(p => p.id === replyToMessage.sender_id)?.full_name || 'رسالة')}
                      </div>
                      <div className="text-secondary line-clamp-1 text-xs">{replyToMessage.is_deleted ? 'تم حذف هذه الرسالة' : (replyToMessage.content || 'مرفق')}</div>
                    </div>
                    <button type="button" className="text-secondary hover:text-error p-1 bg-surface-hover rounded-full" onClick={() => setReplyToMessage(null)}>
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form className={`chat-input-area ${replyToMessage ? 'rounded-tl-none rounded-tr-none border-t-0' : ''}`} onSubmit={handleSendMessage}>
                  <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                  <input type="file" accept="image/*" ref={imageInputRef} className="hidden" onChange={handleFileChange} />
                  
                  <button type="button" className="chat-input-attachment" title="إرفاق ملف" onClick={handleFileUploadClick}>
                    <Paperclip size={20} />
                  </button>
                  <button type="button" className="chat-input-attachment" title="إرسال صورة" onClick={handleImageUploadClick}>
                    <ImageIcon size={20} />
                  </button>
                  
                  {isRecording ? (
                    <div className="flex-1 flex items-center justify-between px-3 h-[42px] bg-error/5 rounded-[1.2rem] border border-error/20 animate-fade-in">
                      <div className="flex items-center gap-2 text-error">
                        <div className="w-2.5 h-2.5 rounded-full bg-error animate-pulse"></div>
                        <span className="font-mono text-sm font-semibold" dir="ltr">{formatTime(recordingTime)}</span>
                      </div>
                      <button type="button" className="text-error opacity-70 hover:opacity-100 text-sm font-semibold" onClick={cancelRecording}>
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <textarea 
                      className="chat-textarea custom-scrollbar"
                      placeholder="اكتب رسالتك هنا..."
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      rows={1}
                    />
                  )}
                  
                  {isRecording ? (
                    <button type="button" className="chat-send-btn bg-error hover:bg-error-600" onClick={stopRecording}>
                      <Square size={16} fill="currentColor" />
                    </button>
                  ) : newMessage.trim() || attachmentPreview ? (
                    <button type="submit" className="chat-send-btn">
                      <Send size={18} style={{ transform: 'translateX(-1px)' }} />
                    </button>
                  ) : (
                    <button type="button" className="chat-input-attachment" style={{color: 'var(--brand-500)'}} onMouseDown={startRecording}>
                      <Mic size={20} />
                    </button>
                  )}
                </form>
              </>
            )
          ) : (
            // ----- LIST VIEW -----
            <>
              <div className="chat-header">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  الرسائل <span className="badge badge-brand text-xs">{conversations.length}</span>
                </h3>
                <div className="flex items-center gap-2">
                  <button className="btn btn-ghost btn-icon p-1 text-tertiary hover:text-primary">
                    <Search size={18} />
                  </button>
                  {(user.role === 'admin' || user.role === 'department_head') && (
                    <button 
                      className="btn btn-ghost btn-icon p-1 text-tertiary hover:text-primary"
                      onClick={() => setIsCreatingGroup(true)}
                      title="إنشاء مجموعة عمل"
                    >
                      <Plus size={20} />
                    </button>
                  )}
                  <button 
                    className="btn btn-ghost btn-icon p-1 text-tertiary hover:text-primary lg:hidden"
                    onClick={() => setIsOpen(false)}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="chat-list custom-scrollbar">
                {conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-secondary gap-3 p-6 text-center">
                    <MessageCircle size={48} className="opacity-20" />
                    <p>لا توجد رسائل حالياً.</p>
                    <p className="text-xs">سيتم عرض محادثاتك مع فريق العمل هنا.</p>
                  </div>
                ) : (
                  conversations.map(conv => {
                    const unread = conv.last_message && !conv.last_message.is_read && conv.last_message.sender_id !== user.id;
                    return (
                      <div 
                        key={conv.id} 
                        className="chat-list-item"
                        onClick={() => setActiveConv(conv)}
                      >
                        <div className="avatar-container">
                          <div className="w-12 h-12 rounded-full bg-surface border border-light flex items-center justify-center text-brand-600 font-bold shadow-sm overflow-hidden">
                            {getConvAvatar(conv)}
                          </div>
                          {conv.type !== 'group' && <div className="chat-item-status"></div>}
                        </div>
                        <div className="chat-item-content">
                          <div className="chat-item-header">
                            <span className="chat-item-title">{getConvName(conv)}</span>
                            {conv.last_message && (
                              <span className={`chat-item-time ${unread ? 'text-brand font-bold' : ''}`}>
                                {new Date(conv.last_message.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                          {conv.last_message && (
                            <div className={`chat-item-preview ${unread ? 'font-bold text-primary' : ''}`}>
                              {conv.last_message.sender_id === user.id ? 'أنت: ' : ''}
                              {conv.last_message.attachment_url ? '📎 محتوى مرفق' : conv.last_message.content}
                            </div>
                          )}
                        </div>
                        {unread && (
                          <div className="w-3 h-3 rounded-full bg-brand-500 flex-shrink-0 flex self-center shadow-[0_0_8px_rgba(108,92,231,0.8)]"></div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </>
          )}

          {/* Delete Confirm Modal Layer inside the chat widget */}
          {showDeleteConfirm && (
            <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 rounded-[1.25rem]">
               <div className="bg-surface-card p-5 rounded-xl border border-default shadow-2xl max-w-sm w-full animate-fade-in text-center">
                 <Trash2 size={48} className="text-error mx-auto mb-3 opacity-80" />
                 <h3 className="text-lg font-bold mb-2">تأكيد الحذف</h3>
                 <p className="text-secondary text-sm mb-5">هل أنت متأكد من حذف هذه المجموعة؟ لا يمكن التراجع عن هذا الإجراء وسيتم مسح كل المحادثات والملفات.</p>
                 <div className="flex gap-2 w-full">
                   <button className="btn btn-ghost flex-1" onClick={() => setShowDeleteConfirm(false)}>إلغاء</button>
                   <button className="btn bg-error text-white hover:bg-error-600 border-error flex-1" onClick={handleDeleteGroup}>نعم، احذف</button>
                 </div>
               </div>
            </div>
          )}

          {/* Remove Member Confirm Modal Layer */}
          {showRemoveConfirm && (
            <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 rounded-[1.25rem]">
               <div className="bg-surface-card p-5 rounded-xl border border-default shadow-2xl max-w-sm w-full animate-fade-in text-center">
                 <UserMinus size={48} className="text-error mx-auto mb-3 opacity-80" />
                 <h3 className="text-lg font-bold mb-2">تأكيد الإزالة</h3>
                 <p className="text-secondary text-sm mb-5">هل أنت متأكد من إزالة هذا العضو من المجموعة؟ لن يتمكن من رؤية المحادثات بعد الآن.</p>
                 <div className="flex gap-2 w-full">
                   <button className="btn btn-ghost flex-1" onClick={() => { setShowRemoveConfirm(false); setMemberToRemove(null); }}>إلغاء</button>
                   <button className="btn bg-error text-white hover:bg-error-600 border-error flex-1" onClick={executeRemoveMember}>نعم، إزالة</button>
                 </div>
               </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <div 
        className="chat-widget-button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (isOpen) {
            setActiveConv(null);
            setIsCreatingGroup(false);
          }
        }}
        title="عالم لمات - الدردشة"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} />}
        {!isOpen && unreadCount > 0 && (
          <div className="chat-widget-badge">{unreadCount}</div>
        )}
      </div>
    </div>
  );
}
