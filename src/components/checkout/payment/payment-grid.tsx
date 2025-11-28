import { RadioGroup } from '@headlessui/react';
import { useTranslation } from 'next-i18next';
import { Fragment, useEffect, useState } from 'react';
import Alert from '@/components/ui/alert';
import CashOnDelivery from '@/components/checkout/payment/cash-on-delivery';
import { useAtom } from 'jotai';
import { paymentGatewayAtom } from '@/store/checkout';
import cn from 'classnames';
import { useSettings } from '@/framework/settings';
import { PaymentGateway } from '@/types';
import PaymentOnline from '@/components/checkout/payment/payment-online';
import Spinner from '@/components/ui/loaders/spinner/spinner';
import PaymentSubGrid from './payment-sub-grid';
import { PayMongoCase } from './payment-variable-case';
import { StripeIcon } from '@/components/icons/payment-gateways/stripe';
import { PayPalIcon } from '@/components/icons/payment-gateways/paypal';
import { MollieIcon } from '@/components/icons/payment-gateways/mollie';
import { RazorPayIcon } from '@/components/icons/payment-gateways/razorpay';
import { SSLComerz } from '@/components/icons/payment-gateways/sslcomerz';
import { PayStack } from '@/components/icons/payment-gateways/paystack';
import { IyzicoIcon } from '@/components/icons/payment-gateways/iyzico';
import { XenditIcon } from '@/components/icons/payment-gateways/xendit';
import { BkashIcon } from '@/components/icons/payment-gateways/bkash';
import { PaymongoIcon } from '@/components/icons/payment-gateways/paymongo';
import { FlutterwaveIcon } from '@/components/icons/payment-gateways/flutterwave';

interface PaymentSubGateways {
  name: string;
  value: string;
}

interface PaymentMethodInformation {
  name: string;
  value: PaymentGateway;
  icon: any;
  component: React.FunctionComponent;
}

interface PaymentGroupOptionProps {
  payment: PaymentMethodInformation;
  theme?: string;
}

const PaymentGroupOption: React.FC<PaymentGroupOptionProps> = ({
  payment: { name, value, icon },
  theme,
}) => {
  return (
    <RadioGroup.Option value={value}>
      {({ checked }) => (
        <div
          className={cn(
            'relative flex h-full w-full cursor-pointer items-center justify-center rounded border border-gray-200 bg-light p-3 text-center mt-3',
            checked && '!border-accent bg-light shadow-600',
            {
              '!border-accent bg-light shadow-600': theme === 'bw' && checked,
            }
          )}
        >
          {icon ? (
            <>{icon}</>
          ) : (
            <span className="text-xs font-semibold text-heading">{name}</span>
          )}
        </div>
      )}
    </RadioGroup.Option>
  );
};

const PaymentGrid: React.FC<{ className?: string; theme?: 'bw' }> = ({
  className,
  theme,
}) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gateway, setGateway] = useAtom(paymentGatewayAtom);
  const { t } = useTranslation('common');
  const { settings, isLoading } = useSettings();

  const [availableGateway, setAvailableGateway] = useState<any[]>([]);
  const [defaultGateway, setDefaultGateway] = useState<string>('');

  // Update available gateways when settings change
  useEffect(() => {
    if (settings?.paymentGateway) {
      setAvailableGateway(settings.paymentGateway);
    }
  }, [settings?.paymentGateway]);

  // Update default gateway when settings change
  useEffect(() => {
    if (settings?.defaultPaymentGateway) {
      setDefaultGateway(settings.defaultPaymentGateway.toUpperCase());
    }
  }, [settings?.defaultPaymentGateway]);

  // Set current gateway
  useEffect(() => {
    if (availableGateway.length > 0) {
      setGateway(defaultGateway || availableGateway[0]?.name.toUpperCase());
    } else if (settings?.useCashOnDelivery) {
      setGateway(PaymentGateway.COD);
    }
  }, [availableGateway, defaultGateway, settings?.useCashOnDelivery]);

  if (isLoading) {
    return <Spinner showText={false} />;
  }

  const AVAILABLE_PAYMENT_METHODS_MAP: Record<
    PaymentGateway,
    PaymentMethodInformation
  > = {
    STRIPE: { name: 'Stripe', value: PaymentGateway.STRIPE, icon: <StripeIcon />, component: PaymentOnline },
    PAYPAL: { name: 'Paypal', value: PaymentGateway.PAYPAL, icon: <PayPalIcon />, component: PaymentOnline },
    RAZORPAY: { name: 'RazorPay', value: PaymentGateway.RAZORPAY, icon: <RazorPayIcon />, component: PaymentOnline },
    MOLLIE: { name: 'Mollie', value: PaymentGateway.MOLLIE, icon: <MollieIcon />, component: PaymentOnline },
    SSLCOMMERZ: { name: 'SslCommerz', value: PaymentGateway.SSLCOMMERZ, icon: <SSLComerz />, component: PaymentOnline },
    PAYSTACK: { name: 'Paystack', value: PaymentGateway.PAYSTACK, icon: <PayStack />, component: PaymentOnline },
    XENDIT: { name: 'Xendit', value: PaymentGateway.XENDIT, icon: <XenditIcon />, component: PaymentOnline },
    IYZICO: { name: 'Iyzico', value: PaymentGateway.IYZICO, icon: <IyzicoIcon />, component: PaymentOnline },
    BKASH: { name: 'bKash', value: PaymentGateway.BKASH, icon: <BkashIcon />, component: PaymentOnline },
    PAYMONGO: { name: 'Paymongo', value: PaymentGateway.PAYMONGO, icon: <PaymongoIcon />, component: PaymentOnline },
    FLUTTERWAVE: { name: 'Flutterwave', value: PaymentGateway.FLUTTERWAVE, icon: <FlutterwaveIcon />, component: PaymentOnline },
    CASH_ON_DELIVERY: { name: t('text-cash-on-delivery'), value: PaymentGateway.COD, icon: '', component: CashOnDelivery },
  };

  const PaymentMethod = AVAILABLE_PAYMENT_METHODS_MAP[gateway];
  const Component = PaymentMethod?.component ?? CashOnDelivery;

  let payment_sub_gateway: PaymentSubGateways[] = [];
  if (gateway === PaymentGateway.PAYMONGO) {
    payment_sub_gateway = PayMongoCase;
  }

  return (
    <div className={className}>
      {errorMessage && (
        <Alert
          message={t(`common:${errorMessage}`)}
          variant="error"
          closeable
          className="mt-5"
          onClose={() => setErrorMessage(null)}
        />
      )}

      <RadioGroup value={gateway} onChange={setGateway}>
        <RadioGroup.Label className="mb-5 block text-base font-semibold text-heading">
          {t('text-choose-payment')}
        </RadioGroup.Label>

        <div className="mb-8 mt-1">
          {settings?.useEnableGateway &&
            availableGateway.map((gatewayItem: any, index: number) => {
              const gatewayKey = gatewayItem?.name.toUpperCase() as PaymentGateway;

              if (!AVAILABLE_PAYMENT_METHODS_MAP[gatewayKey]) return null;

              return (
                <Fragment key={index}>
                  <PaymentGroupOption
                    theme={theme}
                    payment={AVAILABLE_PAYMENT_METHODS_MAP[gatewayKey]}
                  />
                </Fragment>
              );
            })}

          {/* {settings?.useCashOnDelivery && (
            <PaymentGroupOption
              theme={theme}
              payment={AVAILABLE_PAYMENT_METHODS_MAP[PaymentGateway.COD]}
            />
          )} */}
        </div>
      </RadioGroup>

      <PaymentSubGrid
        theme={theme}
        gateway={gateway}
        paymentSubGateway={payment_sub_gateway}
      />

      <div>
        <Component />
      </div>
    </div>
  );
};

export default PaymentGrid;