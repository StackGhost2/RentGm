import './RentGMLogo.css';

interface RentGMLogoProps {
  /** "dark" renders white text for use on dark or photo backgrounds. */
  tone?: 'default' | 'dark';
}

const RentGMLogo = ({ tone = 'default' }: RentGMLogoProps) => {
  return (
    <span className={`rentgm-logo${tone === 'dark' ? ' rentgm-logo--dark' : ''}`}>
      <span className="rentgm-logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="20" height="20" fill="none">
          <path
            d="M5 14.2 16 5l11 9.2V26a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 26V14.2Z"
            fill="currentColor"
            opacity=".28"
          />
          <path
            d="M3.5 15 16 4.5 28.5 15M8 12.4V26.5h16V12.4"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M13 26.5v-6.2a3 3 0 0 1 6 0v6.2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="rentgm-logo-name">
        Rent<span className="rentgm-logo-accent">GM</span>
      </span>
    </span>
  );
};

export default RentGMLogo;
