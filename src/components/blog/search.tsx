import React from 'react';

type SearchProps = {
  placeholder: string;
};

export default function Search({ placeholder }: SearchProps) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
    />
  );
}
