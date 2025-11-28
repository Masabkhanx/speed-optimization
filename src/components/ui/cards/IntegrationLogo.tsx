import React from 'react';
import Image from 'next/image';
interface IntegrationLogoProps {
  name: string;
  logo: string;
}

const IntegrationLogo: React.FC<IntegrationLogoProps> = ({ name, logo }) => {
  return (
    <div className="flex flex-col items-center">
       <div className="relative h-16 w-16">
        <Image
          src={logo}
          alt={`${name} logo`}
          fill
          className="object-contain"
        />
      </div>
      <span className="mt-2 text-sm text-body-dark">{name}</span>
    </div>
  );
};

export default IntegrationLogo;