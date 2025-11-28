import { useState, useEffect, useRef } from 'react';
import { Dialog } from '@headlessui/react';

import Input from '@/components/ui/forms/input';
import Button from '../ui/button';

interface OtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (otp: string) => void;
  email: string;
}

export default function OtpModal({ isOpen, onClose, onSubmit, email }: OtpModalProps) {
  const [otp, setOtp] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 0) return;
    onSubmit(otp);
    setOtp('');
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100); // Autofocus
    } else {
      setOtp('');
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
          <Dialog.Title className="text-lg font-semibold text-gray-800 mb-2">Enter OTP</Dialog.Title>
          <p className="text-sm text-gray-600 mb-4">
            We&apos;ve sent a one-time code to <strong>{email}</strong>. Please check your inbox.
          </p>
          <form onSubmit={handleSubmit}>
            <Input
              name="otp"
              type="text"
              inputMode="numeric"
              ref={inputRef}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              required
              className="mb-4"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={otp.length !== 6}>
                Verify OTP
              </Button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
