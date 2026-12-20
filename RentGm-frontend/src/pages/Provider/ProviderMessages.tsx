import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CircleDollarSign,
  Home,
  MessageCircle,
  Search,
  SendHorizontal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemoSession } from '../../data/demoSession';
import { useConversations, reloadConversations } from '../../data/conversations';
import { createPaymentRequest } from '../../services/paymentRequestsApi';
import '../Customer/PaymentRequests.css';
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
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentPurpose, setPaymentPurpose] = useState('');
  const [isCreatingPaymentRequest, setIsCreatingPaymentRequest] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState('');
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

  const handleCreatePaymentRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedConversation || isCreatingPaymentRequest) return;
    const amountGmd = Number(paymentAmount);
    if (!Number.isSafeInteger(amountGmd) || amountGmd < 10) {
      setError({ conversationId: selectedConversation.id, message: 'Enter an amount of at least GMD 10.' });
      return;
    }

    setIsCreatingPaymentRequest(true);
    setError(null);
    setPaymentNotice('');
    try {
      await createPaymentRequest(selectedConversation.id, amountGmd, paymentPurpose.trim());
      setPaymentNotice('Payment request sent. The renter can review it in their Payments page.');
      setPaymentAmount('');
      setPaymentPurpose('');
      setIsPaymentFormOpen(false);
    } catch (requestError: unknown) {
      setError({
        conversationId: selectedConversation.id,
        message: requestError instanceof Error ? requestError.message : 'Could not create the payment request.',
      });
    } finally {
      setIsCreatingPaymentRequest(false);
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
            <Search size={17} aria-hidden="true" />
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
                  setIsPaymentFormOpen(false);
                  setPaymentNotice('');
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
                <MessageCircle size={28} aria-hidden="true" />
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
                <Link to={`/provider/properties/${selectedConversation.property.id}/view`} className="provider-chat-property">
                  <span><Home size={18} aria-hidden="true" /></span>
                  <div>
                    <small>Property</small>
                    <strong>{selectedConversation.property.title}</strong>
                  </div>
                </Link>
                <button
                  type="button"
                  className="payment-request-trigger"
                  onClick={() => {
                    setIsPaymentFormOpen((isOpen) => !isOpen);
                    setPaymentNotice('');
                    setError(null);
                  }}
                >
                  <CircleDollarSign size={17} aria-hidden="true" />
                  Request payment
                </button>
              </div>

              {isPaymentFormOpen && (
                <form className="payment-request-form" onSubmit={(event) => void handleCreatePaymentRequest(event)}>
                  <strong>Send a payment request to {selectedConversation.customer.fullName}</strong>
                  <p className="payment-safety-note">
                    Create this only after you and the renter have agreed on the amount and what it covers.
                  </p>
                  <label>
                    Agreed amount (GMD)
                    <input
                      type="number"
                      min="10"
                      max="2147483647"
                      step="1"
                      required
                      value={paymentAmount}
                      onChange={(event) => setPaymentAmount(event.target.value)}
                    />
                  </label>
                  <label>
                    What is this payment for?
                    <input
                      type="text"
                      minLength={3}
                      maxLength={120}
                      required
                      placeholder="e.g. First month's rent and security deposit"
                      value={paymentPurpose}
                      onChange={(event) => setPaymentPurpose(event.target.value)}
                    />
                  </label>
                  <label className="payment-request-confirmation">
                    <input type="checkbox" required />
                    I confirm that the renter and I have agreed on this amount and payment purpose.
                  </label>
                  {error?.conversationId === selectedConversation.id && (
                    <p className="payment-error" role="alert">{error.message}</p>
                  )}
                  <div className="payment-request-form__actions">
                    <button
                      type="button"
                      className="payment-request-cancel"
                      onClick={() => setIsPaymentFormOpen(false)}
                      disabled={isCreatingPaymentRequest}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="payment-request-submit"
                      disabled={isCreatingPaymentRequest}
                    >
                      {isCreatingPaymentRequest ? 'Sending...' : 'Send payment request'}
                    </button>
                  </div>
                </form>
              )}
              {paymentNotice && <p className="payment-safety-note" role="status">{paymentNotice}</p>}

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
                  {isSending ? '…' : <SendHorizontal size={19} aria-label="Send message" />}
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
