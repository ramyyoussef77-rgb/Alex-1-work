
import React from 'react';
import CompassIcon from './icons/CompassIcon';

const Header: React.FC = () => {
  return (
    <header className="bg-sea-blue text-sand-beige p-6 shadow-lg">
      <div className="container mx-auto flex items-center justify-center space-x-4">
        <CompassIcon className="w-10 h-10 text-highlight" />
        <div>
          <h1 className="text-4xl font-serif font-bold">Alexandria Cultural Compass</h1>
          <p className="text-light-blue text-sm">Your AI guide to the Pearl of the Mediterranean</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
