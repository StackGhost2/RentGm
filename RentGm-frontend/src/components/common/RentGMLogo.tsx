import { Home } from 'lucide-react';
import './RentGMLogo.css';

const RentGMLogo = () => {
  return (
    <span className="rentgm-logo">
      <span className="rentgm-logo-mark">
        <Home size={18} aria-hidden="true" />
      </span>
      <span className="rentgm-logo-name">RentGM</span>
    </span>
  );
};

export default RentGMLogo;
