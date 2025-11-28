import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

type Reward = {
  id: string;
  title: string;
  description: string;
  required: number;
  amount: string;
};

type Step = {
  id: string;
  title: string;
  description: string;
};

type Stats = {
  referred: number;
  earned: string;
  pending: string;
  available: string;
  nextRewardAt: number;
};

type ReferralData = {
  title: string;
  stats: Stats;
  rewards: Reward[];
  content: Step[];
};

export default function ReferralPage() {
  const { t } = useTranslation('referral');
  const router = useRouter();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchReferralData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/referral?language=${language}`
        );
        
        if (response.data) {
          // Extract the content from the API response
          setReferralData(response.data);
        }
      } catch (error) {
        console.error('Error fetching referral data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReferralData();
  }, [language]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:loading')}</p>
      </div>
    );
  }

  if (!referralData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:no-data-found')}</p>
      </div>
    );
  }

  const { title, content } = referralData;

  // Progress Bar calculation
  //const progressValue = (stats.referred / stats.nextRewardAt) * 100;

  return (
    <>
      <Seo title="Referral Program" url="referral" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          <p className="max-w-3xl text-lg text-body-dark">
            {t('Invite friends and earn rewards together')}
          </p>
        </header>

        {/* Stats Summary */}
        {/* <div className="mb-16 rounded-xl bg-gradient-to-r from-accent to-accent-dark p-6 text-white md:p-10">
          <div className="flex flex-col items-center justify-between md:flex-row">
            <div className="mb-6 text-center md:mb-0 md:text-left">
              <h2 className="mb-2 text-2xl font-bold lg:text-3xl">
                {t('referral-your-stats')}
              </h2>
              <p className="text-accent-light">
                {t('referral-stats-description')}
              </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-6 sm:grid-cols-4 md:w-auto">
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.referred}</p>
                <p className="text-sm">{t('referral-referred')}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.earned}</p>
                <p className="text-sm">{t('referral-earned')}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.pending}</p>
                <p className="text-sm">{t('referral-pending')}</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.available}</p>
                <p className="text-sm">{t('referral-available')}</p>
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded bg-gray-200 mt-8">
            <div
              className="h-full rounded bg-white"
              style={{ width: `${progressValue}%` }}
            />
          </div>
          <p className="mt-2 text-center text-sm text-accent-light">
            {t('referral-progress-text', {
              current: stats.referred,
              needed: stats.nextRewardAt,
            })}
          </p>
        </div> */}

        {/* Referral Link */}
        <div className="mb-16 rounded-xl border border-gray-200 bg-gray-50 p-6 md:p-8">
          <h2 className="mb-4 text-lg font-bold text-heading md:text-xl">
            {t('referral-your-link')}
          </h2>
          <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
            <div className="flex-1 overflow-hidden rounded-lg border border-gray-300 bg-white p-3 text-gray-800">
              <p className="truncate">https://example.com/ref/yourusername</p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText('https://example.com/ref/yourusername');
                alert('Link copied!');
              }}
              className="flex-shrink-0 bg-gray-800 text-white px-4 py-2 rounded"
            >
              Copy Link
            </button>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <button className="bg-facebook hover:bg-facebook-dark text-white px-4 py-2 rounded">
              {t('referral-share-facebook')}
            </button>
            <button className="bg-twitter hover:bg-twitter-dark text-white px-4 py-2 rounded">
              {t('referral-share-twitter')}
            </button>
            <button className="bg-linkedin hover:bg-linkedin-dark text-white px-4 py-2 rounded">
              {t('referral-share-linkedin')}
            </button>
            <button className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded">
              {t('referral-share-email')}
            </button>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="mb-8 text-2xl font-bold text-heading">
            {t('referral-how-it-works')}
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {content.map((step, index) => (
              <div key={index} className="">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent text-xl font-bold text-white">
                  {index + 1}
                </div>
                <h3 className="mb-3 text-lg font-semibold text-heading">
                  {t(step.title)}
                </h3>
                <p className="text-body-dark">
                  <div dangerouslySetInnerHTML={{ __html: step.description }} />
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Rewards */}
        {/* <div>
          <h2 className="mb-8 text-center text-2xl font-bold text-heading">
            {t('referral-rewards-title')}
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rewards.map((reward) => (
              <div
                key={reward.id}
                className={`rounded-xl border p-4 ${stats.referred >= reward.required ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}
              >
                <h3 className="text-lg font-bold">{t(reward.title)}</h3>
                <p className="text-sm text-gray-600">
                   <div dangerouslySetInnerHTML={{ __html: reward.description }} />
                </p>
                <p className="mt-2 text-sm">{t('referral-requires', { count: reward.required })}</p>
                <p className="mt-2 text-xl font-bold text-accent">{reward.amount}</p>
              </div>
            ))}
          </div>
        </div> */}
      </section>
    </>
  );
}

ReferralPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'referral'])),
    },
  };
};