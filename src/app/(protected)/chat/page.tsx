'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getDataProvider } from '@/lib/data/provider';
import type { ChatConversation, ChatMessage, User } from '@/types';
import { 
  Send, Paperclip, MoreVertical, Search, 
  Users, User as UserIcon, Settings, Plus,
  Image as ImageIcon, File as FileIcon, Loader2,
  Mic, Square, X, Info, ChevronRight, Edit2, Trash2, LogOut, Camera, UserPlus, UserMinus, MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { WhatsAppAudioPlayer } from '@/components/chat/WhatsAppAudioPlayer';

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [attachmentPreview, setAttachmentPreview] = useState<{ url: string, name: string, type: string, isAudio?: boolean } | null>(null);
  const [replyToMessage, setReplyToMessage] = useState<ChatMessage | null>(null);
  
  // Group Management State
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [isEditingGroup, setIsEditingGroup] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [memberToAdd, setMemberToAdd] = useState('');
  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupAvatar, setNewGroupAvatar] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Audio Recording Hook
  const { isRecording, recordingTime, audioBlob, audioUrl, startRecording, stopRecording, cancelRecording, clearAudio } = useAudioRecorder();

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

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const dp = getDataProvider();
      const [convs, users] = await Promise.all([
        dp.getConversations({ user_id: user?.id }),
        dp.getUsers()
      ]);
      setConversations(convs);
      setAllUsers(users);
      if (convs.length > 0) {
        setSelectedChat(convs[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const dp = getDataProvider();
      const msgs = await dp.getMessages(chatId);
      setMessages(msgs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id);
      setShowGroupInfo(false);
      setIsEditingGroup(false);
      setNewGroupTitle(selectedChat.title || '');
      setNewGroupAvatar(selectedChat.avatar_url || '');

      // Mark messages as read
      markMessagesAsRead(selectedChat.id);
    }
  }, [selectedChat]);

  const markMessagesAsRead = async (chatId: string) => {
    if (!user) return;
    const dp = getDataProvider();
    
    // Simplistic read receipt mark:
    // Update all unread messages in this conversation not sent by me.
    // In a real app we'd have a specific method in provider, simulating it via a loop or dedicated call.
    // For now we assume updating the messages array locally is enough for visual.
    setMessages(prev => prev.map(m => {
      if (m.sender_id !== user.id && !m.is_read) {
        // Ideally we hit the DB here. 
        // dp.updateMessage(m.id, { is_read: true }) // If such method existed
        return { ...m, is_read: true };
      }
      return m;
    }));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!newMessage.trim() && !attachmentPreview) || !selectedChat || !user || isSending) return;

    if (isRecording) {
      stopRecording();
      return;
    }

    setIsSending(true);
    try {
      const dp = getDataProvider();
      
      let attUrl = attachmentPreview?.url;
      let attName = attachmentPreview?.name;
      let attType = attachmentPreview?.type;

      const res = await dp.sendMessage({
        conversation_id: selectedChat.id,
        sender_id: user.id,
        content: newMessage.trim() || undefined,
        attachment_url: attUrl,
        attachment_name: attName,
        attachment_type: attType,
        reply_to_id: replyToMessage?.id
      });

      if (res.success && res.data) {
        setMessages(prev => [...prev, res.data!]);
        setNewMessage('');
        setAttachmentPreview(null);
        setReplyToMessage(null);
        clearAudio();
        
        // Update last message in sidebar
        setConversations(prev => prev.map(c => 
          c.id === selectedChat.id ? { ...c, last_message: res.data! } : c
        ));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  // --- Group Management Functions ---
  const handleUpdateGroup = async () => {
    if (!selectedChat || !newGroupTitle.trim()) return;
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(selectedChat.id, {
      title: newGroupTitle.trim(),
      avatar_url: newGroupAvatar,
    });
    if (res.success && res.data) {
      setSelectedChat(res.data);
      setIsEditingGroup(false);
      fetchData(); // reload conversations
    }
  };

  const handleDeleteGroup = async () => {
    if (!selectedChat) return;
    const dp = getDataProvider();
    await dp.deleteGroupConversation(selectedChat.id);
    setSelectedChat(null);
    setShowGroupInfo(false);
    setShowDeleteConfirm(false);
    fetchData();
  };

  const handleLeaveGroup = async () => {
    if (!selectedChat || !user) return;
    const newParticipants = selectedChat.participants.filter(id => id !== user.id);
    const dp = getDataProvider();
    await dp.updateGroupConversation(selectedChat.id, { participants: newParticipants });
    setSelectedChat(null);
    setShowGroupInfo(false);
    fetchData();
  };

  const handleAddMember = async () => {
    if (!selectedChat || !memberToAdd) return;
    if (selectedChat.participants.includes(memberToAdd)) return;

    const newParticipants = [...selectedChat.participants, memberToAdd];
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(selectedChat.id, { participants: newParticipants });
    
    if (res.success && res.data) {
      setSelectedChat(res.data);
      setIsAddingMember(false);
      setMemberToAdd('');
      fetchData();
    }
  };

  const confirmRemoveMember = (memberId: string) => {
    setMemberToRemove(memberId);
    setShowRemoveConfirm(true);
  };

  const executeRemoveMember = async () => {
    if (!selectedChat || !memberToRemove) return;
    if (memberToRemove === user?.id) return; 

    const newParticipants = selectedChat.participants.filter(id => id !== memberToRemove);
    const dp = getDataProvider();
    const res = await dp.updateGroupConversation(selectedChat.id, { participants: newParticipants });
    
    if (res.success && res.data) {
      setSelectedChat(res.data);
      setShowRemoveConfirm(false);
      setMemberToRemove(null);
      fetchData();
    }
  };

  const handleReplyMessage = (msg: ChatMessage) => {
    setReplyToMessage(msg);
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!selectedChat) return;
    const dp = getDataProvider();
    const res = await dp.deleteMessage(msgId);
    if (res.success) {
      fetchMessages(selectedChat.id);
    }
  };

  // Helper arrays
  const groupMedia = messages.filter(m => m.attachment_url);

  if (!user) return null;

  return (
    <div className="chat-page h-[calc(100vh-160px)] flex bg-surface-card border border-default rounded-2xl overflow-hidden shadow-xl animate-fade-in relative">
      {/* Sidebar */}
      <div className="w-80 border-l border-default flex flex-col bg-surface-subtle/30">
        <div className="p-4 border-b border-default bg-surface-card flex items-center justify-between">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <MessageSquare className="text-brand" size={20} />
            المحادثات
          </h2>
          <button className="p-2 hover:bg-surface-hover rounded-full transition-colors">
            <Plus size={18} className="text-secondary" />
          </button>
        </div>

        <div className="p-3">
          <div className="relative">
            <Search className="absolute top-1/2 right-3 -translate-y-1/2 text-tertiary" size={14} />
            <input 
              type="text" 
              placeholder="البحث في المحادثات..." 
              className="input input-sm w-full pr-9 bg-surface-card"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin text-brand" size={24} />
            </div>
          ) : conversations.length > 0 ? (
            <div className="divide-y divide-default/50">
              {conversations.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full p-4 flex gap-3 text-right hover:bg-white transition-all relative group ${selectedChat?.id === chat.id ? 'bg-white' : ''}`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-brand/10 shadow-sm bg-surface">
                      {chat.avatar_url ? (
                        <img src={chat.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-brand bg-brand/5">
                          {chat.type === 'group' ? <Users size={20} /> : <UserIcon size={20} />}
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-0.5 -left-0.5 w-3 h-3 bg-success rounded-full border-2 border-surface-card"></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                      <span className="font-bold truncate text-primary group-hover:text-brand transition-colors">
                        {chat.title || 'محادثة مباشرة'}
                      </span>
                      <span className="text-[10px] text-tertiary whitespace-nowrap">
                        {chat.last_message ? format(new Date(chat.last_message.created_at), 'HH:mm', { locale: ar }) : ''}
                      </span>
                    </div>
                    <p className="text-xs text-secondary truncate">
                      {chat.last_message?.attachment_url ? '📎 محتوى مرفق' : (chat.last_message?.content || 'ابدأ المحادثة الآن...')}
                    </p>
                  </div>
                  {selectedChat?.id === chat.id && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-brand rounded-l-full"></div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 p-6 text-center text-secondary">
              <MessageSquare size={48} className="mb-4 opacity-10" />
              <p className="text-sm">لا توجد محادثات نشطة حالياً</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-surface-card">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-default bg-surface-card flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-default shadow-sm bg-surface">
                  {selectedChat.avatar_url ? (
                    <img src={selectedChat.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-brand bg-brand/5">
                      {selectedChat.type === 'group' ? <Users size={18} /> : <UserIcon size={18} />}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-primary leading-tight">
                    {selectedChat.title || 'محادثة مباشرة'}
                  </h3>
                  <span className="text-[10px] text-success font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-success rounded-full"></span>
                    متصل الآن
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-surface-hover rounded-full transition-colors text-secondary">
                  <Search size={18} />
                </button>
                <button 
                  className={`p-2 rounded-full transition-colors ${showGroupInfo ? 'bg-brand/10 text-brand' : 'hover:bg-surface-hover text-secondary'}`}
                  onClick={() => setShowGroupInfo(!showGroupInfo)}
                >
                  <Info size={18} />
                </button>
              </div>
            </div>

            {/* Main Layout containing messages and optional info sidebar */}
            <div className="flex-1 flex overflow-hidden">
              
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#f8fafc] flex flex-col relative custom-scrollbar">
              {messages.map((msg, idx) => {
                const isMine = msg.sender_id === user.id;
                const sender = allUsers.find(u => u.id === msg.sender_id);
                const repliedMsg = msg.reply_to_id ? messages.find(m => m.id === msg.reply_to_id) : null;
                const repliedMsgSender = repliedMsg ? (repliedMsg.sender_id === user.id ? 'أنت' : allUsers.find(p => p.id === repliedMsg.sender_id)?.full_name) : 'رسالة';
                
                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-start' : 'justify-end'} group relative`}>
                    <div className={`flex gap-3 max-w-[75%] ${isMine ? 'flex-row' : 'flex-row-reverse'} ${msg.is_deleted ? 'opacity-60 italic' : ''}`}>
                      <div className="flex-shrink-0 mt-auto">
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-default bg-white shadow-sm flex items-center justify-center">
                          {sender?.avatar_url ? (
                            <img src={sender.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] font-bold text-brand">{sender?.full_name?.charAt(0) || 'U'}</span>
                          )}
                        </div>
                      </div>

                      {/* Hover Actions */}
                      <div className={`absolute top-1/2 -translate-y-1/2 ${isMine ? '-right-10' : '-left-10'} opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 z-10`}>
                         {!msg.is_deleted && (
                           <button className="p-1.5 bg-surface-card border border-default rounded-full shadow-sm text-secondary hover:text-brand transition-colors" title="رد" onClick={() => handleReplyMessage(msg)}>
                             <MessageCircle size={14} />
                           </button>
                         )}
                         {isMine && !msg.is_deleted && (
                           <button className="p-1.5 bg-surface-card border border-default rounded-full shadow-sm text-secondary hover:text-error transition-colors" title="حذف" onClick={() => handleDeleteMessage(msg.id)}>
                             <Trash2 size={14} />
                           </button>
                         )}
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className={`p-3 rounded-2xl shadow-sm text-sm relative ${
                          isMine 
                            ? 'bg-brand text-white rounded-br-none' 
                            : 'bg-white text-primary border border-default rounded-bl-none'
                        }`}>
                          {msg.reply_to_id && repliedMsg && !msg.is_deleted && (
                            <div className="text-xs bg-black/10 dark:bg-black/5 p-2 rounded mb-2 border-r-2 border-white/50 cursor-pointer hover:bg-black/20 text-right overflow-hidden mt-1">
                              <div className="font-bold mb-1">{repliedMsgSender}</div>
                              <div className="line-clamp-1 opacity-80">{repliedMsg.is_deleted ? 'تم حذف هذه الرسالة' : (repliedMsg.content || 'مرفق')}</div>
                            </div>
                          )}

                          {msg.attachment_url && !msg.is_deleted && (
                            <div className="mb-2 max-w-full rounded overflow-hidden relative">
                              {msg.attachment_type?.startsWith('image') ? (
                                <a href={msg.attachment_url} target="_blank" rel="noreferrer">
                                  <img src={msg.attachment_url} alt="attachment" className="max-w-[250px] h-auto rounded cursor-pointer hover:opacity-90" />
                                </a>
                              ) : msg.attachment_type?.startsWith('audio') ? (
                                <WhatsAppAudioPlayer src={msg.attachment_url} isSender={isMine} />
                              ) : (
                                <a href={msg.attachment_url} download={msg.attachment_name} className={`flex items-center gap-2 p-3 text-sm transition-colors rounded ${isMine ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-surface hover:bg-surface-hover text-primary'}`}>
                                  <Paperclip size={16} className="opacity-70" /> 
                                  <span className="underline decoration-dashed truncate max-w-[200px]">{msg.attachment_name || 'ملف مرفق'}</span>
                                </a>
                              )}
                            </div>
                          )}
                          
                          {msg.content && <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>}
                          
                          <div className={`text-[10px] mt-1 flex items-center gap-1 opacity-70 ${isMine ? 'justify-end' : 'justify-start text-tertiary'}`}>
                            {format(new Date(msg.created_at), 'HH:mm', { locale: ar })}
                            {isMine && <span className={`text-[12px] leading-none ${msg.is_read ? 'text-blue-300' : ''}`}>✓✓</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Group Info Sidebar (if open) */}
            {showGroupInfo && (
              <div className="w-80 border-r border-default bg-surface-card flex flex-col animate-slide-in-right z-10">
                <div className="p-4 border-b border-default flex items-center gap-3">
                  <button className="btn btn-ghost btn-icon p-1" onClick={() => setShowGroupInfo(false)}>
                    <ChevronRight size={20} />
                  </button>
                  <h3 className="font-bold">معلومات {selectedChat.type === 'group' ? 'المجموعة' : 'المحادثة'}</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
                  {/* Header/Avatar */}
                  <div className="flex flex-col items-center gap-3 pb-6 border-b border-default">
                    <div className="w-24 h-24 rounded-full border border-light flex items-center justify-center bg-surface overflow-hidden relative group">
                      {isEditingGroup ? (
                        <>
                          {newGroupAvatar ? (
                            <img src={newGroupAvatar} alt="" className="w-full h-full object-cover" />
                          ) : selectedChat.avatar_url ? (
                            <img src={selectedChat.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Users size={32} className="text-secondary" />
                          )}
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer text-white" 
                               onClick={() => avatarInputRef.current?.click()}>
                            <Camera size={24} />
                          </div>
                          <input type="file" accept="image/*" ref={avatarInputRef} className="hidden" onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.readAsDataURL(file);
                              reader.onload = () => setNewGroupAvatar(reader.result as string);
                            }
                          }} />
                        </>
                      ) : (
                        selectedChat.avatar_url ? (
                          <img src={selectedChat.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-brand bg-brand/5 text-3xl">
                            {selectedChat.type === 'group' ? <Users size={32} /> : <UserIcon size={32} />}
                          </div>
                        )
                      )}
                    </div>
                    
                    {isEditingGroup ? (
                      <div className="w-full mt-2">
                        <input className="input text-center font-bold mb-2" value={newGroupTitle} onChange={e => setNewGroupTitle(e.target.value)} />
                        <div className="flex gap-2 justify-center">
                          <button className="btn btn-sm btn-ghost" onClick={() => setIsEditingGroup(false)}>إلغاء</button>
                          <button className="btn btn-sm btn-primary" onClick={handleUpdateGroup}>حفظ</button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                          {selectedChat.title || 'محادثة مباشرة'}
                          {selectedChat.created_by === user.id && (
                            <button className="text-secondary hover:text-brand" onClick={() => setIsEditingGroup(true)}>
                              <Edit2 size={14} />
                            </button>
                          )}
                        </h2>
                        <p className="text-sm text-secondary mt-1">{selectedChat.participants.length} عضو</p>
                      </div>
                    )}
                  </div>

                  {/* Media Grid */}
                  <div className="py-4 border-b border-default">
                    <h4 className="font-semibold text-sm mb-3">الوسائط والمستندات ({groupMedia.length})</h4>
                    <div className="grid grid-cols-4 gap-2">
                      {groupMedia.slice(0, 8).map(m => (
                        <div key={m.id} className="aspect-square rounded-lg bg-surface-hover border border-light overflow-hidden flex items-center justify-center cursor-pointer hover:border-brand-300">
                           {m.attachment_type?.startsWith('image') ? (
                             <img src={m.attachment_url} alt="" className="w-full h-full object-cover" />
                           ) : m.attachment_type?.startsWith('audio') ? (
                             <Mic size={16} className="text-secondary" />
                           ) : (
                             <Paperclip size={16} className="text-secondary" />
                           )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Members */}
                  <div className="py-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm">الأعضاء</h4>
                      {selectedChat.type === 'group' && selectedChat.created_by === user.id && !isAddingMember && (
                        <button className="btn btn-ghost btn-sm text-brand p-1 h-auto min-h-0" onClick={() => setIsAddingMember(true)}>
                          <UserPlus size={16} /> إضافة
                        </button>
                      )}
                    </div>

                    {isAddingMember && (
                      <div className="mb-4 p-3 bg-surface border border-brand-200 rounded-lg animate-fade-in relative">
                        <button className="absolute top-2 right-2 text-secondary hover:text-error" onClick={() => setIsAddingMember(false)}>
                          <X size={14} />
                        </button>
                        <h5 className="text-xs font-bold mb-2">عضو جديد</h5>
                        <select 
                          className="input input-sm mb-2" 
                          value={memberToAdd} 
                          onChange={e => setMemberToAdd(e.target.value)}
                        >
                          <option value="">اختر موظفاً...</option>
                          {allUsers.filter(p => !selectedChat.participants.includes(p.id)).map(p => (
                            <option key={p.id} value={p.id}>{p.full_name}</option>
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
                      {selectedChat.participants.map(pid => {
                        const pUser = pid === user.id ? user : allUsers.find(p => p.id === pid);
                        if (!pUser) return null;
                        return (
                          <div key={pid} className="flex items-center gap-3 p-2 hover:bg-surface-hover rounded-lg group">
                            <div className="w-8 h-8 rounded-full border border-light flex items-center justify-center overflow-hidden font-bold text-xs">
                              {pUser.avatar_url ? <img src={pUser.avatar_url} alt="" className="w-full h-full object-cover" /> : pUser.full_name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-bold">{pid === user.id ? 'أنت' : pUser.full_name}</div>
                            </div>
                            {pid === selectedChat.created_by && <span className="badge badge-success text-[10px]">مشرف</span>}
                            {selectedChat.created_by === user?.id && pid !== user?.id && (
                              <button 
                                className="text-secondary hover:text-error opacity-0 group-hover:opacity-100 transition-opacity p-1" 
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
                  <div className="mt-6 flex flex-col gap-2 border-t border-default pt-4">
                    {selectedChat.type === 'group' && selectedChat.participants.includes(user.id) && (
                      <button className="flex items-center gap-3 p-3 text-error hover:bg-error/10 font-bold rounded-lg text-sm transition-colors w-full" onClick={handleLeaveGroup}>
                        <LogOut size={18} /> الخروج من المجموعة
                      </button>
                    )}
                    {selectedChat.created_by === user.id && (
                      <button className="flex items-center gap-3 p-3 text-error hover:bg-error/10 font-bold rounded-lg text-sm transition-colors w-full" onClick={() => setShowDeleteConfirm(true)}>
                        <Trash2 size={18} /> حذف المجموعة نهائياً
                      </button>
                    )}
                  </div>

                </div>
              </div>
            )}
            
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-default bg-surface-card flex flex-col gap-2 z-10 w-full shrink-0">
              
              {replyToMessage && (
                <div className="px-4 py-2 bg-brand/5 border-r-2 border-brand text-sm flex items-center justify-between animate-fade-in relative z-10 rounded-xl mb-2">
                  <div className="overflow-hidden">
                    <div className="font-bold text-brand text-xs mb-1">
                      الرد على {replyToMessage.sender_id === user?.id ? 'نفسك' : (allUsers.find(p => p.id === replyToMessage.sender_id)?.full_name || 'رسالة')}
                    </div>
                    <div className="text-secondary line-clamp-1 text-xs">{replyToMessage.is_deleted ? 'تم حذف هذه الرسالة' : (replyToMessage.content || 'مرفق')}</div>
                  </div>
                  <button type="button" className="text-secondary hover:text-error p-1 bg-surface-hover rounded-full" onClick={() => setReplyToMessage(null)}>
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Attachment Preview Area */}
              {attachmentPreview && (
                <div className="p-3 bg-surface border border-default rounded-xl flex items-center gap-3 animate-fade-in relative z-10 w-max max-w-full">
                  <button type="button" className="absolute -top-2 -right-2 bg-error text-white rounded-full p-1 shadow-md hover:scale-110 active:scale-95 transition-all" onClick={() => {
                    setAttachmentPreview(null);
                    clearAudio();
                  }}>
                    <X size={12} />
                  </button>
                  <div className="w-12 h-12 bg-white rounded flex items-center justify-center overflow-hidden border border-default">
                     {attachmentPreview.type.startsWith('image') ? (
                       <img src={attachmentPreview.url} alt="" className="w-full h-full object-cover" />
                     ) : attachmentPreview.type.startsWith('audio') ? (
                       <Mic size={20} className="text-brand animate-pulse" />
                     ) : (
                       <Paperclip size={20} className="text-secondary" />
                     )}
                  </div>
                  <div className="flex-1 min-w-0 pr-2">
                    {attachmentPreview.type.startsWith('audio') ? (
                      <audio controls src={attachmentPreview.url} className="h-8 w-[250px] outline-none" />
                    ) : (
                      <>
                        <div className="text-sm font-semibold truncate max-w-[200px]" dir="ltr">{attachmentPreview.name}</div>
                        <div className="text-xs text-secondary">سيتم إرفاق هذا الملف...</div>
                      </>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      // We'll reuse the fast base64 handler from ChatWidget
                      const reader = new FileReader();
                      reader.readAsDataURL(file);
                      reader.onload = () => {
                         setAttachmentPreview({ url: reader.result as string, name: file.name, type: file.type });
                      };
                    } catch (err) {
                      console.error(err);
                    }
                    if (e.target) e.target.value = '';
                  }} 
                />
                
                <div className="flex gap-1">
                  <button type="button" className="p-2.5 hover:bg-surface-hover rounded-xl transition-colors text-secondary border border-transparent hover:border-default" onClick={() => fileInputRef.current?.click()}>
                    <Paperclip size={20} />
                  </button>
                </div>
                
                {isRecording ? (
                  <div className="flex-1 flex items-center justify-between px-4 py-2.5 bg-error/5 rounded-xl border border-error/20 animate-fade-in">
                    <div className="flex items-center gap-3 text-error">
                      <div className="w-3 h-3 rounded-full bg-error animate-pulse"></div>
                      <span className="font-mono text-base font-semibold" dir="ltr">
                        {Math.floor(recordingTime / 60).toString().padStart(2, '0')}:{(recordingTime % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                    <button type="button" className="text-error opacity-70 hover:opacity-100 text-sm font-semibold px-4 py-1" onClick={cancelRecording}>
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="اكتب رسالتك هنا..." 
                      className="input w-full bg-surface-subtle border-none focus:ring-2 focus:ring-brand/20 transition-all text-sm py-3 px-4 rounded-xl"
                    />
                  </div>
                )}

                {isRecording ? (
                  <button 
                    type="button" 
                    onClick={stopRecording}
                    className="p-3 bg-error text-white rounded-xl shadow-lg shadow-error/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Square size={20} fill="currentColor" />
                  </button>
                ) : newMessage.trim() || attachmentPreview ? (
                  <button 
                    type="submit" 
                    disabled={isSending}
                    className="p-3 bg-brand text-white rounded-xl shadow-lg shadow-brand/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                  >
                    {isSending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} style={{ transform: 'translateX(-1px)' }} />}
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onMouseDown={startRecording}
                    className="p-3 bg-brand/10 text-brand rounded-xl hover:bg-brand hover:text-white transition-all"
                  >
                    <Mic size={20} />
                  </button>
                )}
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-[#f8fafc]">
            <div className="w-24 h-24 bg-brand/5 rounded-full flex items-center justify-center mb-6 animate-pulse-slow">
              <MessageSquare size={48} className="text-brand/30" />
            </div>
            <h3 className="heading-3 text-primary mb-2">اختر محادثة للبدء</h3>
            <p className="text-secondary max-w-sm">
              تواصل مع زملائك في الفريق بشكل فوري وآمن. يمكنك مشاركة الملفات لمشاريع ومهمات مشتركة.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Re-using some existing components or icons for better look
function MessageSquare({ className, size }: { className?: string; size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
