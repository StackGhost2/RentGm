import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, Search, SendHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reloadConversations, useConversations } from '../../data/conversations';
import {
  fetchConversationMessages,
  markConversationRead,
  sendConversationMessage,
  type ConversationMessage,
  subscribeToMessagingUpdates,
} from '../../services/messagingApi';
import './CustomerPages.css';

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' });

const Messages = () => {
  const conversations = useConversations();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [loadedConversationId, setLoadedConversationId] = useState<string | null>(null);
  const [messagePage, setMessagePage] = useState<{
    conversationId: string;
    hasMore: boolean;
    nextCursor: string | null;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [actionError, setActionError] = useState<{ conversationId: string; message: string } | null>(null);
  const selectedConversationId = selectedId ?? conversations[0]?.id ?? null;
  const selectedConversationIdRef = useRef(selectedConversationId);
  useEffect(() => {
    selectedConversationIdRef.current = selectedConversationId;
  }, [selectedConversationId]);
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  );
  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return conversations.filter((conversation) =>
      `${conversation.provider.fullName} ${conversation.property.title} ${conversation.latestMessage?.body ?? ''}`
        .toLowerCase()
        .includes(query),
    );
  }, [conversations, search]);

  useEffect(() => {
    if (!selectedConversationId) return;
    let active = true;
    Promise.all([
      fetchConversationMessages(selectedConversationId),
      markConversationRead(selectedConversationId),
    ])
      .then(([page]) => {
        if (active) {
          setMessages(page.messages);
          setLoadedConversationId(selectedConversationId);
          setMessagePage({
            conversationId: selectedConversationId,
            hasMore: page.hasMore,
            nextCursor: page.nextCursor,
          });
        }
        return reloadConversations();
      })
      .catch((error: unknown) => {
        if (active) {
          setActionError({
            conversationId: selectedConversationId,
            message: error instanceof Error ? error.message : 'Could not load this conversation.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [selectedConversationId]);

  useEffect(() => subscribeToMessagingUpdates(
    async (event) => {
      await reloadConversations();
      if (selectedConversationIdRef.current !== event.conversationId) return;
      const [page] = await Promise.all([
        fetchConversationMessages(event.conversationId),
        markConversationRead(event.conversationId),
      ]);
      setMessages((current) => {
        const byId = new Map(current.map((item) => [item.id, item]));
        page.messages.forEach((item) => byId.set(item.id, item));
        return [...byId.values()].sort((left, right) =>
          left.createdAt.localeCompare(right.createdAt),
        );
      });
      setLoadedConversationId(event.conversationId);
      setMessagePage({
        conversationId: event.conversationId,
        hasMore: page.hasMore,
        nextCursor: page.nextCursor,
      });
      await reloadConversations();
    },
    reloadConversations,
    (error) => {
      const conversationId = selectedConversationIdRef.current;
      if (conversationId) setActionError({ conversationId, message: error.message });
    },
  ), []);

  const selectConversation = (id: string) => {
    setSelectedId(id);
    setIsChatOpen(true);
  };

  const handleSendMessage = async () => {
    const body = message.trim();
    if (!body || !selectedConversation || isSending) return;
    setIsSending(true);
    setActionError(null);
    try {
      const sentMessage = await sendConversationMessage(selectedConversation.id, body);
      setMessages((current) => [...current, sentMessage]);
      setMessage('');
      await reloadConversations();
    } catch (error: unknown) {
      setActionError({
        conversationId: selectedConversation.id,
        message: error instanceof Error ? error.message : 'Could not send your message.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleLoadOlderMessages = async () => {
    if (
      !selectedConversation ||
      messagePage?.conversationId !== selectedConversation.id ||
      !messagePage.nextCursor ||
      isLoadingOlder
    ) return;
    setIsLoadingOlder(true);
    setActionError(null);
    try {
      const page = await fetchConversationMessages(
        selectedConversation.id,
        messagePage.nextCursor,
      );
      setMessages((current) => [...page.messages, ...current]);
      setMessagePage({
        conversationId: selectedConversation.id,
        hasMore: page.hasMore,
        nextCursor: page.nextCursor,
      });
    } catch (error: unknown) {
      setActionError({
        conversationId: selectedConversation.id,
        message: error instanceof Error ? error.message : 'Could not load older messages.',
      });
    } finally {
      setIsLoadingOlder(false);
    }
  };

  return (
    <div className={`customer-page messages-page${isChatOpen ? ' messages-page--chat-open' : ''}`}>
      <div className="customer-page-header">
        <div><h1>Messages</h1><p>Chat with property owners and agents about their listings.</p></div>
        <Link to="/customer/properties" className="ui-btn ui-btn--ghost"><Search size={17} aria-hidden="true" />Find rentals</Link>
      </div>

      <div className={`messages-container${isChatOpen ? ' messages-container--chat-open' : ''}`}>
        <aside className="conversation-sidebar">
          <div className="conversation-header">
            <h2>Conversations</h2>
            <span>{conversations.length}</span>
          </div>
          <label className="conversation-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search conversations</span>
            <input
              type="search"
              placeholder="Search conversations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="conversation-list">
            {filteredConversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`conversation-item${selectedConversation?.id === conversation.id ? ' conversation-active' : ''}`}
                onClick={() => selectConversation(conversation.id)}
              >
                <div className="conversation-avatar">
                  {conversation.provider.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                </div>
                <div className="conversation-info">
                  <div className="conversation-name-row">
                    <strong>{conversation.provider.fullName}</strong>
                    <span>{formatTime(conversation.updatedAt)}</span>
                  </div>
                  <small>{conversation.property.title}</small>
                  <div className="conversation-message-row">
                    <p>{conversation.latestMessage?.body ?? 'No messages yet'}</p>
                    {conversation.unreadCount > 0 && <span className="conversation-unread">{conversation.unreadCount}</span>}
                  </div>
                </div>
              </button>
            ))}
            {filteredConversations.length === 0 && (
              <p className="conversation-empty">No conversations yet. Contact a provider from a property page to start one.</p>
            )}
          </div>
        </aside>

        <section className="chat-panel">
          {selectedConversation ? (
            <>
              <div className="chat-header">
                <button type="button" className="chat-back-btn" aria-label="Back to conversations" onClick={() => setIsChatOpen(false)}>
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <div className="chat-user">
                  <div className="conversation-avatar">
                    {selectedConversation.provider.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h2>{selectedConversation.provider.fullName}</h2>
                    <p>Property owner · {selectedConversation.property.title}</p>
                  </div>
                </div>
                <Link to={`/customer/properties/${selectedConversation.property.id}`} className="ui-btn ui-btn--ghost chat-property-link">View property</Link>
              </div>
              {actionError?.conversationId === selectedConversation.id && (
                <p className="customer-action-error" role="alert">{actionError.message}</p>
              )}
              <div className="chat-messages">
                <div className="chat-date">About {selectedConversation.property.title}</div>
                {loadedConversationId === selectedConversation.id &&
                  messagePage?.conversationId === selectedConversation.id &&
                  messagePage.hasMore && (
                    <button
                      type="button"
                      className="ui-btn ui-btn--ghost chat-load-older"
                      onClick={() => void handleLoadOlderMessages()}
                      disabled={isLoadingOlder}
                    >
                      {isLoadingOlder ? 'Loading...' : 'Load older messages'}
                    </button>
                  )}
                {loadedConversationId !== selectedConversation.id &&
                  actionError?.conversationId !== selectedConversation.id &&
                  <p role="status">Loading messages...</p>}
                {loadedConversationId === selectedConversation.id && messages.map((chatMessage) => (
                  <div
                    key={chatMessage.id}
                    className={`message-row ${chatMessage.senderId === selectedConversation.customer.id ? 'sent' : 'received'}`}
                  >
                    <div className="message-bubble">
                      <p>{chatMessage.body}</p>
                      <span>{formatTime(chatMessage.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="chat-input-area">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') void handleSendMessage(); }}
                  aria-label="Message"
                  maxLength={5000}
                />
                <button type="button" className="ui-btn ui-btn--primary chat-send-btn" onClick={() => void handleSendMessage()} disabled={!message.trim() || isSending}>
                  <SendHorizontal size={17} aria-hidden="true" />
                  <span>{isSending ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="conversation-empty chat-empty">
              <span className="customer-empty-icon"><MessageCircle size={24} aria-hidden="true" /></span>
              <p>Select a conversation, or message an owner from any listing to start one.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Messages;
