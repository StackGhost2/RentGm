import { useState } from 'react';
import { Link } from 'react-router-dom';
import './CustomerPages.css';

interface Conversation {
  id: number;
  name: string;
  role: string;
  property: string;
  lastMessage: string;
  time: string;
  unread: number;
  avatar: string;
}

const conversations: Conversation[] = [
  {
    id: 1,
    name: 'Sarah Jallow',
    role: 'Property Agent',
    property: 'Modern 2 Bedroom Apartment',
    lastMessage: 'Yes, the apartment is still available.',
    time: '10:42 AM',
    unread: 2,
    avatar: 'SJ',
  },
  {
    id: 2,
    name: 'Musa Touray',
    role: 'Property Owner',
    property: 'Spacious Family House',
    lastMessage: 'I can arrange a viewing for Tuesday.',
    time: 'Yesterday',
    unread: 0,
    avatar: 'MT',
  },
  {
    id: 3,
    name: 'Fatou Bah',
    role: 'Property Agent',
    property: 'Sea View Apartment',
    lastMessage: 'Thank you for your interest.',
    time: 'Monday',
    unread: 0,
    avatar: 'FB',
  },
];

const Messages = () => {
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation>(conversations[0]);

  const [message, setMessage] = useState('');

  const handleSendMessage = () => {
    if (!message.trim()) return;

    // Backend messaging will be connected here later.
    setMessage('');
  };

  return (
    <div className="customer-page messages-page">
      <div className="customer-page-header">
        <div>
          <h1>Messages</h1>
          <p>
            Communicate with property owners and agents.
          </p>
        </div>

        <Link
          to="/properties"
          className="customer-primary-btn"
        >
          Find Properties
        </Link>
      </div>

      <div className="messages-container">
        {/* Conversations */}
        <aside className="conversation-sidebar">
          <div className="conversation-header">
            <h2>Conversations</h2>
            <span>{conversations.length}</span>
          </div>

          <div className="conversation-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search conversations..."
            />
          </div>

          <div className="conversation-list">
            {conversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`conversation-item ${
                  selectedConversation.id === conversation.id
                    ? 'conversation-active'
                    : ''
                }`}
                onClick={() =>
                  setSelectedConversation(conversation)
                }
              >
                <div className="conversation-avatar">
                  {conversation.avatar}
                </div>

                <div className="conversation-info">
                  <div className="conversation-name-row">
                    <strong>{conversation.name}</strong>

                    <span>{conversation.time}</span>
                  </div>

                  <small>{conversation.property}</small>

                  <div className="conversation-message-row">
                    <p>{conversation.lastMessage}</p>

                    {conversation.unread > 0 && (
                      <span className="conversation-unread">
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat */}
        <section className="chat-panel">
          <div className="chat-header">
            <div className="chat-user">
              <div className="conversation-avatar">
                {selectedConversation.avatar}
              </div>

              <div>
                <h2>{selectedConversation.name}</h2>
                <p>
                  {selectedConversation.role} ·{' '}
                  {selectedConversation.property}
                </p>
              </div>
            </div>

            <Link
              to="/properties/1"
              className="chat-property-link"
            >
              View Property
            </Link>
          </div>

          <div className="chat-messages">
            <div className="chat-date">
              Today
            </div>

            <div className="message-row received">
              <div className="message-bubble">
                <p>
                  Hello! Thank you for your interest in the
                  property.
                </p>
                <span>10:35 AM</span>
              </div>
            </div>

            <div className="message-row sent">
              <div className="message-bubble">
                <p>
                  Hi Sarah, is the apartment still available?
                </p>
                <span>10:38 AM</span>
              </div>
            </div>

            <div className="message-row received">
              <div className="message-bubble">
                <p>
                  Yes, the apartment is still available.
                </p>
                <span>10:42 AM</span>
              </div>
            </div>

            <div className="message-row sent">
              <div className="message-bubble">
                <p>
                  Great. I'd like to arrange a viewing.
                </p>
                <span>10:44 AM</span>
              </div>
            </div>
          </div>

          <div className="chat-input-area">
            <button
              type="button"
              className="chat-attachment-btn"
              aria-label="Attach file"
            >
              +
            </button>

            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  handleSendMessage();
                }
              }}
            />

            <button
              type="button"
              className="chat-send-btn"
              onClick={handleSendMessage}
              disabled={!message.trim()}
            >
              Send
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Messages;