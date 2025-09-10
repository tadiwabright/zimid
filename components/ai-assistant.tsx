'use client';

import type React from 'react';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  FileText,
  CreditCard,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'quick_reply' | 'card' | 'action';
  metadata?: {
    suggestions?: string[];
    cards?: Array<{
      title: string;
      description: string;
      action?: string;
      icon?: string;
    }>;
    actions?: Array<{
      label: string;
      action: string;
      variant?: 'default' | 'outline' | 'secondary';
    }>;
  };
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `🎉 Welcome to your intelligent Zimbabwe eID Assistant! 

I'm your 24/7 AI-powered helper, designed to make your National ID journey as smooth as possible. I can provide instant, accurate answers and guide you through every step.

**🚀 I can help you with:**`,
      type: 'card',
      metadata: {
        cards: [
          {
            title: '🆔 New ID Application',
            description: 'FREE for first-time applicants 16+ years',
            action: 'start_application',
            icon: 'FileText',
          },
          {
            title: '🔄 Renew Your ID',
            description: '$5 USD • Quick 7-14 days process',
            action: 'renew_id',
            icon: 'Clock',
          },
          {
            title: '🔍 Replace Lost ID',
            description: '$10 USD • Professional replacement service',
            action: 'replace_id',
            icon: 'AlertCircle',
          },
          {
            title: '📍 Find Offices',
            description: 'Locate nearest registry with directions',
            action: 'find_offices',
            icon: 'MapPin',
          },
          {
            title: '💰 Fees & Payments',
            description: 'EcoCash, InnBucks, card payments',
            action: 'check_fees',
            icon: 'CreditCard',
          },
          {
            title: '� Track Application',
            description: 'Real-time status updates',
            action: 'track_application',
            icon: 'CheckCircle2',
          },
        ],
        suggestions: [
          '🆔 How do I apply?',
          '📋 What documents do I need?',
          '💰 How much does it cost?',
          '📱 Mobile payments guide',
          '📍 Nearest office location',
          '⏱️ Processing times',
        ],
      },
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationContext, setConversationContext] = useState<{
    currentFlow?: string;
    userProfile?: {
      id?: string;
      name?: string;
      email?: string;
      role?: string;
    };
    applicationData?: {
      id?: string;
      type?: string;
      status?: string;
      progress?: number;
    };
  }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getSmartPlaceholder = () => {
    // Get time-based placeholder
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning! How can I help with your eID?';
    } else if (hour < 17) {
      return 'Good afternoon! What can I help you with?';
    } else {
      return 'Good evening! How can I assist you?';
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuickReply = (suggestion: string) => {
    handleUserMessage(suggestion);
  };

  const handleCardAction = (action: string) => {
    const actionMessages = {
      start_application: 'I want to apply for a new National ID',
      renew_id: 'I need to renew my expired ID',
      replace_id: 'I want to replace my lost/damaged ID',
      find_offices: 'Where is the nearest registry office?',
      check_fees: 'What are the fees for ID services?',
      track_application: 'I want to track my application status',
    };

    const message =
      actionMessages[action as keyof typeof actionMessages] || action;
    handleUserMessage(message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handleUserMessage(input);
  };

  const handleUserMessage = async (messageContent: string) => {
    if (!messageContent.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          context: conversationContext,
          user: user,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content:
          data.message ||
          "I'm having trouble responding right now. Please try again later.",
        type: data.type || 'text',
        metadata: data.metadata,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Update conversation context if provided
      if (data.context) {
        setConversationContext((prev) => ({ ...prev, ...data.context }));
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `🚨 I'm currently experiencing technical difficulties, but I'm still here to help!

🆔 Quick eID Info:
• First-time ID: FREE for citizens 16+ years
• Renewal: $5 USD, 7-14 days processing
• Replacement: $10 USD for lost/damaged IDs
• Documents: Birth certificate + proof of residence
• Payment: EcoCash, InnBucks, or bank cards
• Offices: Harare, Bulawayo, Mutare, Gweru, Masvingo

📞 Emergency Contact: +263 4 794 571

🔄 Please try asking your question again - I'll be working properly in a moment!`,
        type: 'text',
        metadata: {
          suggestions: [
            '🆔 New Application Guide',
            '🔄 Renewal Process',
            '📍 Find Nearest Office',
            '💰 Check Fees & Payment',
          ],
        },
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = (message: Message) => {
    const isUser = message.role === 'user';

    return (
      <div
        key={message.id}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      >
        <div
          className={`max-w-[85%] ${
            isUser
              ? 'bg-green-600 text-white rounded-lg rounded-br-sm'
              : 'bg-gray-50 text-gray-800 rounded-lg rounded-bl-sm'
          } p-4 shadow-sm`}
        >
          <div className="flex items-start space-x-2">
            {!isUser && (
              <div className="flex-shrink-0">
                <Bot className="w-5 h-5 mt-0.5 text-green-600" />
              </div>
            )}
            {isUser && <User className="w-5 h-5 mt-0.5 flex-shrink-0" />}
            <div className="flex-1">
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.content}
              </div>

              {/* Render cards if present */}
              {message.metadata?.cards && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                  {message.metadata.cards.map((card, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() =>
                        card.action && handleCardAction(card.action)
                      }
                    >
                      <div className="flex items-center space-x-2">
                        {card.icon && (
                          <div className="text-green-600">
                            {card.icon === 'FileText' && (
                              <FileText className="w-4 h-4" />
                            )}
                            {card.icon === 'Clock' && (
                              <Clock className="w-4 h-4" />
                            )}
                            {card.icon === 'AlertCircle' && (
                              <AlertCircle className="w-4 h-4" />
                            )}
                            {card.icon === 'MapPin' && (
                              <MapPin className="w-4 h-4" />
                            )}
                            {card.icon === 'CreditCard' && (
                              <CreditCard className="w-4 h-4" />
                            )}
                            {card.icon === 'CheckCircle2' && (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                          </div>
                        )}
                        <div>
                          <h4 className="font-medium text-sm text-gray-900">
                            {card.title}
                          </h4>
                          <p className="text-xs text-gray-600">
                            {card.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Render quick reply suggestions */}
              {message.metadata?.suggestions && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {message.metadata.suggestions.map((suggestion, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                      onClick={() => handleQuickReply(suggestion)}
                    >
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Render action buttons */}
              {message.metadata?.actions && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {message.metadata.actions.map((action, index) => (
                    <Button
                      key={index}
                      variant={action.variant || 'default'}
                      size="sm"
                      className="text-xs"
                      onClick={() => handleCardAction(action.action)}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="w-16 h-16 rounded-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-xl border-[rgba(34,146,0,1)] transition-all duration-200 transform hover:scale-105"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <div className="relative">
              <MessageCircle className="w-6 h-6" />
              <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-yellow-300" />
            </div>
          )}
        </Button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[420px] max-w-[calc(100vw-3rem)] z-50 animate-in slide-in-from-bottom-5 duration-200">
          <Card className="shadow-2xl border-green-200 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Bot className="w-6 h-6" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <span className="text-lg font-semibold">eID Assistant</span>
                    {user && (
                      <div className="text-xs opacity-90">
                        Welcome back, {user.name?.split(' ')[0]}!
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <div
                      className="w-2 h-2 bg-green-300 rounded-full animate-pulse"
                      style={{ animationDelay: '0.5s' }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-green-200 rounded-full animate-pulse"
                      style={{ animationDelay: '1s' }}
                    ></div>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
              {/* Messages Container */}
              <div className="h-[500px] overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white">
                {messages.map(renderMessage)}

                {/* Loading Indicator */}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-gray-50 text-gray-800 p-4 rounded-lg rounded-bl-sm shadow-sm max-w-[85%]">
                      <div className="flex items-center space-x-3">
                        <Bot className="w-5 h-5 text-green-600" />
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                          <div
                            className="w-2 h-2 bg-green-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.1s' }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-green-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.2s' }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          Thinking...
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t bg-white p-4">
                <form onSubmit={handleSubmit} className="flex space-x-3">
                  <div className="flex-1 relative">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={getSmartPlaceholder()}
                      className="pr-4 border-gray-200 focus:border-green-300 focus:ring-green-200"
                      disabled={isLoading}
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 px-4 py-2 transition-all duration-200"
                    disabled={isLoading || !input.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>

                {/* Enhanced Quick Actions */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() =>
                      handleQuickReply('What documents do I need for a new ID?')
                    }
                  >
                    📄 Documents
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() =>
                      handleQuickReply('How much does ID renewal cost?')
                    }
                  >
                    💰 Fees
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() =>
                      handleQuickReply('Where is the nearest registry office?')
                    }
                  >
                    📍 Offices
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() =>
                      handleQuickReply('How do I track my application status?')
                    }
                  >
                    🔍 Track
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() => handleQuickReply('How to pay with EcoCash?')}
                  >
                    📱 EcoCash
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs"
                    onClick={() => handleQuickReply('Download my digital ID')}
                  >
                    💾 Digital ID
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
