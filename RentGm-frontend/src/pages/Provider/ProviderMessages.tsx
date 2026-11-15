import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemoSession } from '../../data/demoSession';
import { useConversations, reloadConversations } from '../../data/conversations';
import {
  fetchConversationMessages,
  markConversationRead,
  sendConversationMessage,
  type ConversationMessage,
  subscribeToMessagingUpdates,
} from '../../services/messagingApi';

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' });

const ProviderMessages = () => {
  const session = useDemoSession();
  const conversations = useConversations();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messageInput, setMessageInput] = useState('');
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
  const [error, setError] = useState<{ conversationId: string; message: string } | null>(null);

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
      `${conversation.customer.fullName} ${conversation.property.title} ${conversation.latestMessage?.body ?? ''}`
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
      .catch((loadError: unknown) => {
        if (active) {
          setError({
            conversationId: selectedConversationId,
            message: loadError instanceof Error ? loadError.message : 'Could not load this conversation.',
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
    (eventError) => {
      const conversationId = selectedConversationIdRef.current;
      if (conversationId) setError({ conversationId, message: eventError.message });
    },
  ), []);

  const handleSendMessage = async () => {
    const body = messageInput.trim();
    if (!body || !selectedConversation || isSending) return;
    setIsSending(true);
    setError(null);
    try {
      const sentMessage = await sendConversationMessage(selectedConversation.id, body);
      setMessages((current) => [...current, sentMessage]);
      setMessageInput('');
      await reloadConversations();
    } catch (sendError: unknown) {
      setError({
        conversationId: selectedConversation.id,
        message: sendError instanceof Error ? sendError.message : 'Could not send your message.',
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
    setError(null);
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
    } catch (loadError: unknown) {
      setError({
        conversationId: selectedConversation.id,
        message: loadError instanceof Error ? loadError.message : 'Could not load older messages.',
      });
    } finally {
      setIsLoadingOlder(false);
    }
  };

  return (
    <main className="provider-main provider-messages-page">
      <header className="provider-header">
        <div>
          <h1>Messages</h1>
          <p>Communicate with property seekers.</p>
        </div>
      </header>

      <section className={`provider-messages-container${isChatOpen ? ' provider-messages-container--chat-open' : ''}`}>
        <div className="provider-conversations">
          <div className="provider-conversations-header">
            <div>
              <h2>Conversations</h2>
              <span>{conversations.length} conversations</span>
            </div>
          </div>

          <div className="provider-message-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search conversations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="provider-conversation-list">
            {filteredConversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`provider-conversation${selectedConversation?.id === conversation.id ? ' active' : ''}`}
                onClick={() => {
                  setSelectedId(conversation.id);
                  setIsChatOpen(true);
                }}
              >
                <div className="provider-conversation-avatar">
                  {conversation.customer.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                </div>
                <div className="provider-conversation-content">
                  <div className="provider-conversation-top">
                    <strong>{conversation.customer.fullName}</strong>
                    <span>{formatTime(conversation.updatedAt)}</span>
                  </div>
                  <p className="provider-conversation-property">{conversation.property.title}</p>
                  <div className="provider-conversation-bottom">
                    <p>{conversation.latestMessage?.body ?? 'No messages yet'}</p>
                    {conversation.unreadCount > 0 && (
                      <span className="provider-unread-count">{conversation.unreadCount}</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
            {filteredConversations.length === 0 && (
              <div className="provider-no-conversations">
                <span>⌕</span>
                <p>No conversations found.</p>
              </div>
            )}
          </div>
        </div>

        <div className="provider-chat">
          {selectedConversation ? (
            <>
              <div className="provider-chat-header">
                <button
                  type="button"
                  className="provider-chat-back"
                  aria-label="Back to conversations"
                  onClick={() => setIsChatOpen(false)}
                >
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <div className="provider-chat-user">
                  <div className="provider-chat-avatar">
                    {selectedConversation.customer.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h3>{selectedConversation.customer.fullName}</h3>
                    <p>Customer</p>
                  </div>
                </div>
                <Link to={`/properties/${selectedConversation.property.id}`} className="provider-chat-property">
                  <span>⌂</span>
                  <div>
                    <small>Property</small>
                    <strong>{selectedConversation.property.title}</strong>
                  </div>
                </Link>
              </div>

              {error?.conversationId === selectedConversation.id && (
                <p className="provider-action-error" role="alert">{error.message}</p>
              )}
              <div className="provider-chat-messages">
                <div className="provider-chat-date">Conversation</div>
                {loadedConversationId === selectedConversation.id &&
                  messagePage?.conversationId === selectedConversation.id &&
                  messagePage.hasMore && (
                    <button
                      type="button"
                      className="profile-secondary-btn"
                      onClick={() => void handleLoadOlderMessages()}
                      disabled={isLoadingOlder}
                    >
                      {isLoadingOlder ? 'Loading...' : 'Load older messages'}
                    </button>
                  )}
                {loadedConversationId !== selectedConversation.id &&
                  error?.conversationId !== selectedConversation.id &&
                  <p role="status">Loading messages...</p>}
                {loadedConversationId === selectedConversation.id && messages.map((message) => (
                  <div
                    key={message.id}
                    className={`provider-chat-message${message.senderId === session?.id ? ' provider-message' : ' customer-message'}`}
                  >
                    <div className="provider-message-bubble">
                      <p>{message.body}</p>
                      <span>{formatTime(message.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="provider-chat-input-area">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(event) => setMessageInput(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') void handleSendMessage(); }}
                  maxLength={5000}
                  aria-label="Message"
                />
                <button
                  type="button"
                  className="provider-send-button"
                  onClick={() => void handleSendMessage()}
                  disabled={!messageInput.trim() || isSending}
                >
                  {isSending ? 'Sending...' : '➤'}
                </button>
              </div>
            </>
          ) : (
            <div className="provider-no-conversations">
              <p>Select a conversation to view messages.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default ProviderMessages;
