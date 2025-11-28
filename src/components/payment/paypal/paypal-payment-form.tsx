import { PaymentGateway, PaymentIntentInfo } from '@/types';
import React, { useEffect, useRef, useState } from 'react';

interface PaypalFormProps {
  paymentIntentInfo: PaymentIntentInfo;
  trackingNumber: string;
  paymentGateway: PaymentGateway;
}

const PaypalForm: React.FC<PaypalFormProps> = ({
  paymentIntentInfo,
  trackingNumber,
}) => {
  const paypalRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!paymentIntentInfo || !paymentIntentInfo.amount || !paymentIntentInfo.currency) {
      console.error('Missing paymentIntentInfo');
      return;
    }

    if (loaded) return; // Avoid re-initializing PayPal

    const existingScript = document.querySelector('script[src*="paypal.com/sdk/js"]');
    if (existingScript) {
      setLoaded(true);
      return renderPaypalButtons();
    }

    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_TOKEN;
    if (!clientId) {
      console.error('Missing PayPal client ID');
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=${paymentIntentInfo.currency}`;
    script.async = true;

    script.onload = () => {
      setLoaded(true);
      renderPaypalButtons();
    };

    document.body.appendChild(script);

    return () => {
      // Do not remove the script – just prevent re-renders
    };
  }, [loaded, paymentIntentInfo, trackingNumber]);

  const renderPaypalButtons = () => {
    if (!paypalRef.current || !(window as any).paypal) return;

    (window as any).paypal.Buttons({
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [{
            reference_id: trackingNumber,
            amount: {
              value: paymentIntentInfo.amount,
              currency_code: paymentIntentInfo.currency,
            },
            description: `Order #${trackingNumber}`,
          }],
        });
      },
      onApprove: (data: any, actions: any) => {
        return actions.order.capture().then((details: any) => {
          alert(`Payment completed by ${details.payer.name.given_name}`);
          console.log('Payment details:', details);
        });
      },
      onCancel: () => {
        alert('Payment was cancelled.');
      },
      onError: (err: any) => {
        console.error('PayPal error:', err);
      }
    }).render(paypalRef.current);
  };

  return (
    <div>
      <div ref={paypalRef}></div>
    </div>
  );
};

export default PaypalForm;
