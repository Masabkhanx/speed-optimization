import { useMemo } from 'react';
import { useRouter } from 'next/router';
import { useSettings } from '@/framework/settings';
import { useGlobalSettings } from '@/framework/settings';
import { useUser } from '@/framework/user';
import { useLanguages } from '@/framework/language';
type CurrencySettings = {
  mainCurrency: string;
  targetCurrency: string;
  label: string;
  rate: string; // string, will convert to number
  format?: string;
  symbolPrefix?: string;
  decimals: string; // string, will convert to number
  rounding?: string;
  charming?: string;
};

export function convertAndFormatCurrencyFromSettings({
  amount,
  settings,
  locale = 'en-US',
}: {
  amount: number;
  settings: CurrencySettings;
  locale?: string;
}) {
  const rate = parseFloat(settings.rate);
  const roundingFactor = parseFloat(settings.rounding || '0.00');
  const decimals = parseInt(settings.decimals || '0');
  const charming = parseFloat(settings.charming || '0');

  const convertedAmount = amount * rate;

  // Use Math.ceil to round up to nearest roundingFactor
  //const roundedAmount = Math.ceil(convertedAmount / roundingFactor) * roundingFactor;
  let roundedAmount;

  if (roundingFactor  && roundingFactor > 0) {
    roundedAmount = Math.ceil(convertedAmount / roundingFactor) * roundingFactor;
  } else {
    // fallback: just use the original amount or define behavior
    roundedAmount = convertedAmount;
  }

  // Apply charming adjustment
  const finalAmount = roundedAmount + charming;

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: settings.targetCurrency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return formatter.format(finalAmount);
}
export function roundPrice(amount: number, settings: CurrencySettings) {
  const roundingFactor = parseFloat(settings.rounding || '0.00');
  const charming = parseFloat(settings.charming || '0');

  let roundedAmount;

  if (roundingFactor && roundingFactor > 0) {
    roundedAmount = Math.ceil(amount / roundingFactor) * roundingFactor;
  } else {
    roundedAmount = amount;
  }

  const finalAmount = roundedAmount + charming;

  return finalAmount;
}
export function convertCurrency({
  amount,
  settings,
}: {
  amount: number;
  settings: CurrencySettings;
}) {
  const rate = parseFloat(settings.rate);
  const convertedAmount = amount * rate;
  return convertedAmount;
}

export function convertCurrencyRounding({
  amount,
  settings,
}: {
  amount: number;
  settings: CurrencySettings;
}) {
  const rate = parseFloat(settings.rate);
  const roundingFactor = parseFloat(settings.rounding || '0.00');
  const charming = parseFloat(settings.charming || '0');

  const convertedAmount = amount * rate;

  let roundedAmount;

  if (roundingFactor && roundingFactor > 0) {
    roundedAmount = Math.ceil(convertedAmount / roundingFactor) * roundingFactor;
  } else {
    roundedAmount = convertedAmount;
  }

  const finalAmount = roundedAmount + charming;

  return finalAmount;
}

// export function formatPrice({
//   amount,
//   currencyCode,
//   locale,
//   fractions,
// }: {
//   amount: number;
//   currencyCode: string;
//   locale: string;
//   fractions: number;
// }) {
//   const formatCurrency = new Intl.NumberFormat(locale, {
//     style: 'currency',
//     currency: currencyCode,
//     maximumFractionDigits: fractions,
//   });

//   return formatCurrency.format(amount);
// }

export function formatPrice({
  amount,
  currencyCode,
  locale,
  fractions,
}: {
  amount: number;
  currencyCode: string;
  locale: string;
  fractions: number;
}) {
  if (!currencyCode || typeof currencyCode !== 'string') {
    console.warn('Invalid currency code:', currencyCode);
    return amount.toFixed(fractions); // fallback
  }

  if (!locale || typeof locale !== 'string') {
    console.warn('Invalid locale:', locale);
    return amount.toFixed(fractions); // fallback
  }

  try {
    const formatCurrency = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: fractions,
    });

    return formatCurrency.format(amount);
  } catch (err) {
    console.error('Failed to format currency:', err);
    return amount.toFixed(fractions); // fallback
  }
}


export function formatVariantPrice({
  amount,
  baseAmount,
  currencyCode,
  locale,
  fractions = 2,
}: {
  baseAmount: number;
  amount: number;
  currencyCode: string;
  locale: string;
  fractions: number;
}) {
  const hasDiscount = baseAmount > amount;
  const formatDiscount = new Intl.NumberFormat(locale, { style: 'percent' });
  const discount = hasDiscount
    ? formatDiscount.format((baseAmount - amount) / baseAmount)
    : null;

  const price = formatPrice({ amount, currencyCode, locale, fractions });
  const basePrice = hasDiscount
    ? formatPrice({ amount: baseAmount, currencyCode, locale, fractions })
    : null;

  return { price, basePrice, discount };
}

export default function usePrice(data?: {
  amount: number;
  baseAmount?: number;
  currencyCode?: string;
}) {
  const { settings, isLoading } = useSettings();
  const { locale } = useRouter();
  const { languages } = useLanguages();
  const { globalSettings } = useGlobalSettings();
  const currencyFromAdmin = languages.find((i) => i.value === locale)?.currency ?? "USD";
  const { me } = useUser();
  //get currency when user switch
  const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;
  const currency = savedCurrency ?? me?.profile?.user_currency ?? currencyFromAdmin;
  //const currency = settings?.user_currency ?? settings?.currency;
  const currencyOptions = settings?.currencyOptions ?? { formation: 'en-US', fractions: 2 };
  const usdCurrency = globalSettings?.currencySettings?.find(
  (item: any) => item.targetCurrency === currency
);
//console.log(usdCurrency);

  const currencySettings = usdCurrency ?? {
    mainCurrency: "EUR",
    targetCurrency: "USD",
    label: "US Dollar",
    rate: "1.100000",
    format: "Left",
    symbolPrefix: "$",
    decimals: 2,
    rounding: "0.5",
    charming: "0.000000",
  };
 
  const { amount, baseAmount, currencyCode = currency } = data ?? {};
  const { formation = 'en-US', fractions = 2 } = currencyOptions;

  const value = useMemo(() => {
    if (isLoading || typeof amount !== 'number' || !currencyCode) return '';

    const currentLocale = formation || locale || 'en';
    //console.log(currencyCode);
     //console.log(settings?.currencySettings);
    //if (!currencyCode && settings?.currencySettings)
    if (currencyCode && usdCurrency)
       {
           //console.log('convertAndFormatCurrencyFromSettings');
      return convertAndFormatCurrencyFromSettings({ amount, settings: currencySettings, locale: currentLocale });
    } else {
      return baseAmount
        ? formatVariantPrice({ amount, baseAmount, currencyCode, locale: currentLocale, fractions })
        : formatPrice({ amount, currencyCode, locale: currentLocale, fractions });
    }

  }, [isLoading, amount, baseAmount, currencyCode, formation, fractions, locale, currencySettings]);
  return typeof value === 'string'
    ? { price: value, basePrice: null, discount: null }
    : value;
}

// export default function usePrice(
//   data?: {
//     amount: number;
//     baseAmount?: number;
//     currencyCode?: string;
//   } | null
// ) {
//   const { settings } = useSettings();
//   const currency = settings?.currency;
//   const currencyOptions = settings?.currencyOptions;
//   const { amount, baseAmount, currencyCode, currencyOptionsFormat } = {
//     ...data,
//     currencyCode: currency ?? 'USD',
//     currencyOptionsFormat: currencyOptions ?? {
//       formation: 'en-US',
//       fractions: 2
//     }
//   };
//   const { formation = 'en-US', fractions = 2 } = currencyOptionsFormat!;

//   const { locale } = useRouter();
//   const value = useMemo(() => {
//     if (typeof amount !== 'number' || !currencyCode) return '';
//     const fractionalDigit = fractions ? fractions : 2;
//     let currentLocale = formation ? formation : 'en';
//     // if (process.env.NEXT_PUBLIC_ENABLE_MULTI_LANG) {
//     //   currentLocale = locale ? locale : 'en';
//     // }

//     return baseAmount
//       ? formatVariantPrice({
//         amount,
//         baseAmount,
//         currencyCode,
//         locale: currentLocale,
//         fractions: fractionalDigit,
//       })
//       : formatPrice({
//         amount,
//         currencyCode,
//         locale: currentLocale,
//         fractions: fractionalDigit,
//       });
//   }, [amount, baseAmount, currencyCode, locale]);

//   return typeof value === 'string'
//     ? { price: value, basePrice: null, discount: null }
//     : value;
// }
