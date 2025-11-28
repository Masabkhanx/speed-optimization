import React, { useState } from 'react';
import Link from '@/components/ui/link';
import { Routes } from '@/config/routes';
import { useNeedHelp } from '@/framework/need-help';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import Image from 'next/image';
const TNeedHelpCard: React.FC = () => {
  const { needHelpData, isLoading, error } = useNeedHelp();
  const [imageErrors, setImageErrors] = useState<{[key: string]: boolean}>({});

  const handleImageError = (itemId: string) => {
    setImageErrors(prev => ({ ...prev, [itemId]: true }));
  };

  if (isLoading) {
    return (
      <div className='t_help_card_box'>
        <div className="flex justify-center items-center py-8">
          <Spinner showText={false} />
        </div>
      </div>
    );
  }

  if (error || !needHelpData) {
    // Fallback to default content if API fails
    return (
      <div className='t_help_card_box'>
        <div className="t_status_title mb-4 flex justify-between items-center">
          <h4 className="text-xl font-semibold text-heading">
            Need Help?
          </h4>
        </div>
        <div className="t_help_list_main">
          <div className="t_help_list flex gap-4">
            <div className="t_help_icon">
              <i>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2.5 6.66663L9.075 10.2166C9.34888 10.3994 9.67075 10.4969 10 10.4969C10.3292 10.4969 10.6511 10.3994 10.925 10.2166L17.5 6.66663M4.16667 15.8333H15.8333C16.2754 15.8333 16.6993 15.6577 17.0118 15.3451C17.3244 15.0326 16.2754 14.6087 15.8333 14.1666V5.83329C17.5 5.39127 17.3244 4.96734 17.0118 4.65478C16.6993 4.34222 16.2754 4.16663 15.8333 4.16663H4.16667C3.72464 4.16663 3.30072 4.34222 2.98816 4.65478C2.67559 4.96734 2.5 5.39127 2.5 5.83329V14.1666C2.5 14.6087 2.67559 15.0326 2.98816 15.3451C3.30072 15.6577 3.72464 15.8333 4.16667 15.8333Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </i>
            </div>
            <div className="t_help_desc">
              <h6>Email Support</h6>
              <p>Get help via email within 24 hours</p>
              <a className='t_textLink' href='mailto:support@company.com'>support@company.com</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='t_help_card_box'>
      <div className="t_status_title mb-4 flex justify-between items-center">
        <h4 className="text-xl font-semibold text-heading">
          {needHelpData.title || 'Need Help?'}
        </h4>
      </div>
      
      {/* {needHelpData.subtitle && (
        <p className="text-gray-600 mb-4">{needHelpData.subtitle}</p>
      )}
      
      {needHelpData.description && (
        <p className="text-gray-500 mb-6">{needHelpData.description}</p>
      )} */}

      <div className="t_help_list_main">
        {needHelpData.needHelpItems && needHelpData.needHelpItems.length > 0 ? (
          needHelpData.needHelpItems.map((item, index) => (
            <div key={item.id || index} className="t_help_list flex gap-4">
              <div className="t_help_icon">
                <i>
                  {item.icon && item.icon.original && !imageErrors[item.id] ? (
                    <Image
                      src={item.icon.original}
                      alt={item.title}
                      width={20}
                      height={20}
                      className="w-5 h-5 object-contain"
                      onError={() => handleImageError(item.id)}
                    />
                  ) : (
                    // Default icon if no icon provided or image failed to load
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M6.85667 7.5C7.31417 6.52917 8.54833 5.83333 10 5.83333C11.8417 5.83333 13.3333 6.9525 13.3333 8.33333C13.3333 9.5 12.2683 10.4792 10.8283 10.7558C10.3767 10.8425 10 11.2058 10 11.6667M10 14.1667H10.0083M17.5 10C17.5 10.9849 17.306 11.9602 16.9291 12.8701C16.5522 13.7801 15.9997 14.6069 15.3033 15.3033C14.6069 15.9997 13.7801 16.5522 12.8701 16.9291C11.9602 17.306 10.9849 17.5 10 17.5C9.01509 17.5 8.03982 17.306 7.12987 16.9291C6.21993 16.5522 5.39314 15.9997 4.6967 15.3033C4.00026 14.6069 3.44781 13.7801 3.0709 12.8701C2.69399 11.9602 2.5 10.9849 2.5 10C2.5 8.01088 3.29018 6.10322 4.6967 4.6967C6.10322 3.29018 8.01088 2.5 10 2.5C11.9891 2.5 13.8968 3.29018 15.3033 4.6967C16.7098 6.10322 17.5 8.01088 17.5 10Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </i>
              </div>
              <div className="t_help_desc">
                <h6>{item.title}</h6>
                <p>{item.subtitle}</p>
                <a className='t_textLink' href={item.link || "#"}>{item.link_text}</a>
              </div>
            </div>
          ))
        ) : (
          // Fallback content if no items
          <div className="t_help_list flex gap-4">
            <div className="t_help_icon">
              <i>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2.5 6.66663L9.075 10.2166C9.34888 10.3994 9.67075 10.4969 10 10.4969C10.3292 10.4969 10.6511 10.3994 10.925 10.2166L17.5 6.66663M4.16667 15.8333H15.8333C16.2754 15.8333 16.6993 15.6577 17.0118 15.3451C17.3244 15.0326 16.2754 14.6087 15.8333 14.1666V5.83329C17.5 5.39127 17.3244 4.96734 17.0118 4.65478C16.6993 4.34222 16.2754 4.16663 15.8333 4.16663H4.16667C3.72464 4.16663 3.30072 4.34222 2.98816 4.65478C2.67559 4.96734 2.5 5.39127 2.5 5.83329V14.1666C2.5 14.6087 2.67559 15.0326 2.98816 15.3451C3.30072 15.6577 3.72464 15.8333 4.16667 15.8333Z" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </i>
            </div>
            <div className="t_help_desc">
              <h6>Contact Support</h6>
              <p>Get help from our support team</p>
              <a className='t_textLink' href="mailto:support@company.com">Contact Us</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TNeedHelpCard;