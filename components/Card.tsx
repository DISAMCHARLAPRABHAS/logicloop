
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className, onClick }) => {
  const isClickable = !!onClick;
  const classes = `
    bg-white rounded-xl shadow-md overflow-hidden 
    ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow duration-300' : ''}
    ${className || ''}
  `;

  return (
    <div className={classes} onClick={onClick}>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;
