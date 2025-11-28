import React from 'react';
import Image from 'next/image';
interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
}) => {
  return (
    <div className="rounded-lg bg-white p-6 shadow-md transition-shadow hover:shadow-lg">
      <div className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
        <Image src={icon} alt={title} width={24} height={24} />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-heading">{title}</h3>
      <p className="text-body-dark">{description}</p>
    </div>
  );
};

export default FeatureCard;