import { useState } from 'react';
import { Link } from 'react-router-dom';

type Message = {
  id: number;
  sender: 'provider' | 'customer';
  text: string;
  time: string;
};

type Conversation = {
  id: number;
  customerName: string;
  initials: string;
  property: string;
  propertyId: number;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  messages: Message[];
};

const initialConversations: Conversation[] = [
  {
    id: 1,
    customerName: 'Fatou Jallow',
    initials: 'FJ',
    property: 'Modern 2 Bedroom Apartment',
    propertyId: 1,
    lastMessage: 'Is the apartment still available?',
    time: '10:42 AM',
    unread: 2,
    online: true,
    messages: [
      {
        id: 1,
        sender: 'customer',
        text: 'Hello, I am interested in the Modern 2 Bedroom Apartment.',
        time: '10:20 AM',
      },
      {
        id: 2,
        sender: 'provider',
        text: 'Hello Fatou. Yes, the apartment is currently available.',
        time: '10:25 AM',
      },
      {
        id: 3,
        sender: 'customer',
        text: 'Great. Is the apartment still available for viewing this week?',
        time: '10:40 AM',
      },
      {
        id: 4,
        sender: 'customer',
        text: 'Is the apartment still available?',
        time: '10:42 AM',
      },
    ],
  },
  {
    id: 2,
    customerName: 'Ousman Touray',
    initials: 'OT',
    property: 'Spacious Family House',
    propertyId: 2,
    lastMessage: 'I would like to schedule a viewing.',
    time: 'Yesterday',
    unread: 1,
    online: false,
    messages: [
      {
        id: 1,
        sender: 'customer',
        text: 'Good afternoon. I saw your family house listing.',
        time: 'Yesterday',
      },
      {
        id: 2,
        sender: 'provider',
        text: 'Good afternoon Ousman. How can I help you?',
        time: 'Yesterday',
      },
      {
        id: 3,
        sender: 'customer',
        text: 'I would like to schedule a viewing.',
        time: 'Yesterday',
      },
    ],
  },
  {
    id: 3,
    customerName: 'Mariama Bah',
    initials: 'MB',
    property: 'Sea View Apartment',
    propertyId: 3,
    lastMessage: 'Thank you for the information.',
    time: 'Sep 30',
    unread: 0,
    online: true,
    messages: [
      {
        id: 1,
        sender: 'customer',
        text: 'Hi, could you tell me more about the Sea View Apartment?',
        time: 'Sep 30',
      },
      {
        id: 2,
        sender: 'provider',
        text: 'Of course. It has two bedrooms, two bathrooms and a sea view.',
        time: 'Sep 30',
      },
      {
        id: 3,
        sender: 'customer',
        text: 'Thank you for the information.',
        time: 'Sep 30',
      },
    ],
  },
  {
    id: 4,
    customerName: 'Awa Ceesay',
    initials: 'AC',
    property: 'Spacious Family House',
    propertyId: 2,
    lastMessage: 'I will get back to you soon.',
    time: 'Sep 27',
    unread: 0,
    online: false,
    messages: [
      {
        id: 1,
        sender: 'customer',
        text: 'Is the house furnished?',
        time: 'Sep 27',
      },
      {
        id: 2,
        sender: 'provider',
        text: 'Yes, it is partially furnished.',
        time: 'Sep 27',
      },
      {
        id: 3,
        sender: 'customer',
        text: 'I will get back to you soon.',
        time: 'Sep 27',
      },
    ],
  },
];

const ProviderMessages = () => {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedConversationId, setSelectedConversationId] = useState(1);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const selectedConversation =
    conversations.find(
      (conversation) => conversation.id === selectedConversationId
    ) || conversations[0];

  const filteredConversations = conversations.filter(
    (conversation) =>
      conversation.customerName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      conversation.property.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectConversation = (id: number) => {
    setSelectedConversationId(id);

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id
          ? { ...conversation, unread: 0 }
          : conversation
      )
    );
  };

  const handleSendMessage = () => {
    const trimmedMessage = messageInput.trim();

    if (!trimmedMessage) return;

    const newMessage: Message = {
      id: Date.now(),
      sender: 'provider',
      text: trimmedMessage,
      time: 'Just now',
    };

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              lastMessage: trimmedMessage,
              time: 'Just now',
              messages: [...conversation.messages, newMessage],
            }
          : conversation
      )
    );

    setMessageInput('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="provider-page">
      {/* Sidebar */}
      <aside className="provider-sidebar">
        <div className="provider-sidebar-header">
          <div className="provider-logo">RentGM</div>
          <p>Provider Portal</p>
        </div>

        <div className="provider-profile">
          <div className="provider-avatar">SJ</div>

          <div>
            <h3>Sarah Jallow</h3>
            <span>Property Owner</span>
          </div>
        </div>

        <nav className="provider-sidebar-nav">
          <Link to="/provider/dashboard" className="provider-nav-item">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/provider/properties" className="provider-nav-item">
            <span>⌂</span>
            My Properties
          </Link>

          <Link
            to="/provider/properties/add"
            className="provider-nav-item"
          >
            <span>＋</span>
            Add Property
          </Link>

          <Link to="/provider/viewings" className="provider-nav-item">
            <span>◷</span>
            Viewing Requests
            <span className="provider-nav-badge">2</span>
          </Link>

          <Link
            to="/provider/messages"
            className="provider-nav-item active"
          >
            <span>✉</span>
            Messages
            <span className="provider-nav-badge">3</span>
          </Link>

          <Link
            to="/provider/profile"
            className="provider-nav-item"
          >
            <span>◯</span>
            Profile
          </Link>
        </nav>

        <div className="provider-sidebar-bottom">
          <Link to="/properties" className="provider-browse-link">
            <span>⌕</span>
            Browse Properties
          </Link>

          <button className="provider-signout">
            <span>↪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="provider-main provider-messages-page">
        <header className="provider-topbar">
          <div>
            <h1>Messages</h1>
            <p>Communicate with property seekers.</p>
          </div>

          <button className="provider-notification">
            ♧
            <span></span>
          </button>
        </header>

        <section className="provider-messages-container">
          {/* Conversations */}
          <div className="provider-conversations">
            <div className="provider-conversations-header">
              <div>
                <h2>Conversations</h2>
                <span>
                  {conversations.length} conversations
                </span>
              </div>
            </div>

            <div className="provider-message-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>

            <div className="provider-conversation-list">
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    className={`provider-conversation ${
                      selectedConversation.id === conversation.id
                        ? 'active'
                        : ''
                    }`}
                    onClick={() =>
                      handleSelectConversation(conversation.id)
                    }
                  >
                    <div className="provider-conversation-avatar">
                      {conversation.initials}

                      {conversation.online && (
                        <span className="provider-online-dot"></span>
                      )}
                    </div>

                    <div className="provider-conversation-content">
                      <div className="provider-conversation-top">
                        <strong>{conversation.customerName}</strong>

                        <span>{conversation.time}</span>
                      </div>

                      <p className="provider-conversation-property">
                        {conversation.property}
                      </p>

                      <div className="provider-conversation-bottom">
                        <p>{conversation.lastMessage}</p>

                        {conversation.unread > 0 && (
                          <span className="provider-unread-count">
                            {conversation.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="provider-no-conversations">
                  <span>⌕</span>
                  <p>No conversations found.</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat */}
          <div className="provider-chat">
            <div className="provider-chat-header">
              <div className="provider-chat-user">
                <div className="provider-chat-avatar">
                  {selectedConversation.initials}

                  {selectedConversation.online && (
                    <span className="provider-online-dot"></span>
                  )}
                </div>

                <div>
                  <h3>{selectedConversation.customerName}</h3>

                  <p>
                    {selectedConversation.online
                      ? 'Online'
                      : 'Offline'}
                  </p>
                </div>
              </div>

              <Link
                to={`/properties/${selectedConversation.propertyId}`}
                className="provider-chat-property"
              >
                <span>⌂</span>

                <div>
                  <small>Property</small>
                  <strong>
                    {selectedConversation.property}
                  </strong>
                </div>
              </Link>
            </div>

            <div className="provider-chat-messages">
              <div className="provider-chat-date">
                Today
              </div>

              {selectedConversation.messages.map((message) => (
                <div
                  key={message.id}
                  className={`provider-chat-message ${
                    message.sender === 'provider'
                      ? 'provider-message'
                      : 'customer-message'
                  }`}
                >
                  <div className="provider-message-bubble">
                    <p>{message.text}</p>
                    <span>{message.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="provider-chat-input-area">
              <button
                className="provider-attachment-button"
                title="Attach file"
              >
                ＋
              </button>

              <input
                type="text"
                placeholder="Type your message..."
                value={messageInput}
                onChange={(event) =>
                  setMessageInput(event.target.value)
                }
                onKeyDown={handleKeyDown}
              />

              <button
                className="provider-send-button"
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
              >
                ➤
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProviderMessages;