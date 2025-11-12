'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, User } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardBody } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/EmptyState';
import { usePolling } from '@/hooks/usePolling';
import { fadeInUp, slideInRight } from '@/lib/animations';
import { formatRelativeDate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    fetchConversations();

    // Auto-open conversation if userId in query params
    const userId = searchParams.get('userId');
    if (userId) {
      createOrOpenConversation(parseInt(userId));
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const data = await apiClient.messages.getConversations();
      setConversations(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudieron cargar las conversaciones",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createOrOpenConversation = async (otherUserId: number) => {
    try {
      const conversation = await apiClient.messages.createConversation(otherUserId);
      setSelectedConversation(conversation);
      fetchMessages(conversation.id);

      // Add to list if not exists
      if (!conversations.find(c => c.id === conversation.id)) {
        setConversations([conversation, ...conversations]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la conversación",
        variant: "destructive"
      });
    }
  };

  const fetchMessages = async (conversationId: number) => {
    try {
      const data = await apiClient.messages.getMessages(conversationId);
      setMessages(data);

      // Mark as read
      await apiClient.messages.markAsRead(conversationId);

      // Update conversation unread count
      setConversations(conversations.map(c =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ));
    } catch (error: any) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSelectConversation = (conversation: any) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation.id);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!messageText.trim() || !selectedConversation) return;

    try {
      setSending(true);
      const newMessage = await apiClient.messages.sendMessage({
        conversationId: selectedConversation.id,
        content: messageText.trim()
      });

      setMessages([...messages, newMessage]);
      setMessageText('');
      scrollToBottom();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar el mensaje",
        variant: "destructive"
      });
    } finally {
      setSending(false);
    }
  };

  // Poll for new messages every 3 seconds when a conversation is selected
  usePolling(
    async () => {
      if (selectedConversation) {
        await fetchMessages(selectedConversation.id);
      }
    },
    { interval: 3000, enabled: !!selectedConversation }
  );

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex">
        <div className="w-full md:w-80 border-r p-4">
          <Skeleton className="h-10 mb-4" />
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 mb-2" />
          ))}
        </div>
        <div className="flex-1 p-4">
          <Skeleton className="h-full" />
        </div>
      </div>
    );
  }

  const otherParticipant = selectedConversation?.participants?.find(
    (p: any) => p.id !== user?.id
  );

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-background">
      {/* Conversations Sidebar */}
      <div className={`w-full md:w-80 border-r bg-card ${selectedConversation ? 'hidden md:block' : 'block'}`}>
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Mensajes</h2>
        </div>

        <div className="overflow-y-auto h-[calc(100%-5rem)]">
          {conversations.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground text-sm">
              No hay conversaciones todavía
            </div>
          ) : (
            conversations.map((conversation) => {
              const other = conversation.otherParticipant;
              const isSelected = selectedConversation?.id === conversation.id;

              return (
                <button
                  key={conversation.id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`w-full p-4 border-b hover:bg-muted/50 transition-colors text-left ${
                    isSelected ? 'bg-muted' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={other?.avatar} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {other?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm truncate">
                          {other?.name}
                        </span>
                        {conversation.lastMessage && (
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeDate(conversation.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>

                      {conversation.lastMessage && (
                        <p className="text-sm text-muted-foreground truncate">
                          {conversation.lastMessage.senderId === user?.id && 'Tú: '}
                          {conversation.lastMessage.content}
                        </p>
                      )}
                    </div>

                    {conversation.unreadCount > 0 && (
                      <div className="bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center flex-shrink-0">
                        {conversation.unreadCount}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-card flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedConversation(null)}
                className="md:hidden"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>

              <Avatar>
                <AvatarImage src={otherParticipant?.avatar} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {otherParticipant?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div>
                <h3 className="font-semibold">{otherParticipant?.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {otherParticipant?.email}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {messages.map((message, idx) => {
                  const isMe = message.senderId === user?.id;
                  const showAvatar = idx === 0 || messages[idx - 1].senderId !== message.senderId;

                  return (
                    <motion.div
                      key={message.id}
                      variants={slideInRight}
                      initial="hidden"
                      animate="visible"
                      className={`flex gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMe && showAvatar && (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={otherParticipant?.avatar} />
                          <AvatarFallback className="text-xs bg-primary/10 text-primary">
                            {otherParticipant?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      {!isMe && !showAvatar && <div className="w-8" />}

                      <div
                        className={`max-w-[70%] rounded-lg px-4 py-2 ${
                          isMe
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                        <span className="text-xs opacity-70 mt-1 block">
                          {formatRelativeDate(message.createdAt)}
                        </span>
                      </div>

                      {isMe && showAvatar && (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.avatar} />
                          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                            {user?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      {isMe && !showAvatar && <div className="w-8" />}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t bg-card">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Escribe un mensaje..."
                  disabled={sending}
                  className="flex-1"
                />
                <Button type="submit" disabled={!messageText.trim() || sending} loading={sending}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={User}
              title="Selecciona una conversación"
              description="Elige una conversación de la izquierda para comenzar a chatear"
            />
          </div>
        )}
      </div>
    </div>
  );
}
