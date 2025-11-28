/**
 * This is a singleton to ensure we only instantiate Stripe once.
 */
import { Stripe, loadStripe } from '@stripe/stripe-js';
import axios from 'axios';
import { HttpClient } from '@/framework/client/http-client';
import { API_ENDPOINTS } from '@/framework/client/api-endpoints';
import { Settings } from '@/types';
import { decrypt } from '@/lib/crypto';
let stripePromise: Promise<Stripe | null>;
//const getStripe = () => {
const getStripe = async () => {
  if (!stripePromise) {
    //stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
    try {
      const settings = await HttpClient.get<Settings>(API_ENDPOINTS.GLOBAL_SETTINGS);
      //const stripeKey = settings.options?.stripe_key;
      const stripeKey = settings.options?.paymentGateway?.find(
        (gateway) => gateway.name === 'stripe'
      )?.key;

      if (stripeKey) {
        //const decryptedKey = decrypt(stripeKey);
        const decryptedKey = await decrypt(stripeKey);
        stripePromise = loadStripe(decryptedKey);
      } else {
        console.error('Stripe key not found in settings');
        return null;
      }
    } catch (error) {
      console.error('Error fetching settings for Stripe:', error);
      return null;
    }
  }
  return stripePromise;
};

export default getStripe;
