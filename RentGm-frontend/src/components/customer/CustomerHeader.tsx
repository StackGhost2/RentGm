import type { ReactNode } from 'react';

interface CustomerHeaderProps {
  title: string;
  description: string;
  action?: ReactNode;
}

const CustomerHeader = ({ title, description, action }: CustomerHeaderProps) => {
  return (
    <div className="customer-page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action}
    </div>
  );
};

export default CustomerHeader;
