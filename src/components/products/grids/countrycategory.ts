import { useEffect, useState } from 'react';
import { useCategories } from '@/framework/category';
import { PRODUCTS_PER_PAGE } from '@/framework/client/variables';
import { useRouter } from 'next/router';

interface Props {
  className?: string;
  variables: any;
  column?: any;
  gridClassName?: string;
  searchText?: string;
}

export default function CountryCategory(){
    const { query } = useRouter();
    const homeCatvar={type: 'bags', limit: 30};
    const { categories } =
    useCategories({
        ...homeCatvar,
        ...(query.type && { type: 'bags' }),
    });
    console.log(categories);
    return categories;
}