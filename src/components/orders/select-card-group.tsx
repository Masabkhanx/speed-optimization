import React from "react";
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';

const SelectCardGroup: React.FC = () => {
  return (
    <div className="t_selectCardGroup">
      <div className="space-y-3">
        <Link href={Routes.orders} className="block">
          <div className="t_selectCard active">
            <div className="t_selectCard_content">
              <h4 className="text-sm font-semibold">My Orders</h4>
              <p className="text-xs text-gray-500">View and track your orders</p>
            </div>
          </div>
        </Link>
        
        <Link href={Routes.profile} className="block">
          <div className="t_selectCard">
            <div className="t_selectCard_content">
              <h4 className="text-sm font-semibold">Profile</h4>
              <p className="text-xs text-gray-500">Manage your account</p>
            </div>
          </div>
        </Link>
        
        <Link href={Routes.wishlists} className="block">
          <div className="t_selectCard">
            <div className="t_selectCard_content">
              <h4 className="text-sm font-semibold">Wishlist</h4>
              <p className="text-xs text-gray-500">Your saved items</p>
            </div>
          </div>
        </Link>
        
        <Link href={Routes.downloads} className="block">
          <div className="t_selectCard">
            <div className="t_selectCard_content">
              <h4 className="text-sm font-semibold">Downloads</h4>
              <p className="text-xs text-gray-500">Digital products</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default SelectCardGroup;