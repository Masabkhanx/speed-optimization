import React from 'react';
import { guestNameAtom } from '@/store/checkout';
import { useAtom } from 'jotai';
import Input from '@/components/ui/forms/input';
import classNames from 'classnames';

function GuestName({ count, label }: { count: number; label: string }) {
    const [name, setName] = useAtom(guestNameAtom);
    const isEmpty = name.trim() === '';

    return (
        <div className="p-5 bg-light shadow-700 md:p-8">
            <div className="flex items-center justify-between mb-5 md:mb-8">
                <div className="flex items-center space-x-3 rtl:space-x-reverse md:space-x-4">
                    <button className="flex items-center justify-center w-8 h-8 text-base rounded-full bg-accent text-light lg:text-xl">
                        {count}
                    </button>
                    {/* <p className="text-lg capitalize text-heading lg:text-xl text-red-500">
                        {label}
                        <span className="text-red-500 ml-1">*</span>
                    </p> */}
                     <p
                      className={classNames(
                        'text-lg capitalize text-heading lg:text-xl',
                        isEmpty ? 'text-red-500' : 'text-heading'
                      )}
                    >
                      {label}
                      {isEmpty && <span className="text-red-500 ml-1">*</span>}
                    </p>
                    
                </div>
            </div>

            <div className="block">
                <Input
                    //@ts-ignore
                    value={name}
                    name="guestName"
                    onChange={(e) => setName(e.target.value)}
                    variant="outline"
                    className={`${isEmpty ? 'border border-red-500' : ''}`}
                />
            </div>
        </div>
    );
}

export default GuestName;
