import React from 'react';

type Category = {
  id: string | number;
  name: string;
};

type CategoriesProps = {
  categories: Category[];
};

export default function Categories({ categories }: CategoriesProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Categories</h3>
      <ul className="space-y-2">
        {categories.map((cat) => (
          <li key={cat.id} className="text-sm text-body hover:underline cursor-pointer">
            {cat.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
