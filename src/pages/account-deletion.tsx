import { useTranslation } from 'next-i18next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import { Routes } from '@/config/routes';
export { getServerSideProps } from '@/framework/general.ssr';

export const AccountDeletionPage = () => {
  const { t } = useTranslation('common');

  const supportEmail = "Info@sim2day.com" // for sim2day
//   const supportEmail = "Info@sim2day.com" // for babasim

const appName = "Sim2Day"
// const appName = "Babasim"

  return (
    <>
      <Seo title={'Account Deletion Request'} url={'account-deletion'} />
      <div className="w-full">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-0 py-10 pb-20 md:flex-row md:pb-10 xl:py-14 xl:px-0 xl:pb-14 2xl:px-0">
          <div className="order-1 w-full rounded-lg bg-light p-5 sm:p-8 md:order-2">
            <h1 className="mb-7 font-body text-xl font-bold text-heading md:text-2xl">
              Request Account Deletion
            </h1>
            <p className="mb-4 text-body">
              To request the deletion of your account and associated data, please follow the steps below. This process is permanent and cannot be undone.
            </p>
            <p className="mb-4 text-body">
              This page is for <b>{appName}</b> as shown on our Google Play store listing.
            </p>

            <h2 className="mb-4 mt-8 font-body text-lg font-bold text-heading">
              How to Request Deletion
            </h2>
            <p className="mb-4 text-body">
              Please send an email to our support team at <a href={`mailto:${supportEmail}`} className="text-accent hover:underline bold">{supportEmail}</a> with the subject line "Account Deletion Request".
            </p>
            <p className="mb-4 text-body">
              In the body of the email, please include the following information to help us identify your account:
            </p>
            <ul className="mb-4 list-disc pl-6 text-body">
              <li>Your full name</li>
              <li>The email address associated with your account</li>
              <li>Your username (if applicable)</li>
            </ul>
            <p className="mb-4 text-body">
              Our team will process your request within 30 days and will notify you via email once the deletion is complete.
            </p>

            <h2 className="mb-4 mt-8 font-body text-lg font-bold text-heading">
              Data Deletion and Retention Policy
            </h2>
            <p className="mb-4 text-body">
              When your account is deleted, the following data will be permanently removed:
            </p>
            <ul className="mb-4 list-disc pl-6 text-body">
              <li>Your personal profile information (name, email, etc.)</li>
              <li>Your order history and transaction data</li>
              <li>Any user-generated content you have created (reviews, comments, etc.)</li>
            </ul>

            <p className="mb-4 text-body">
              Please note that some data may be retained for a limited period for legal or security reasons, including:
            </p>
            <ul className="mb-4 list-disc pl-6 text-body">
              <li>Transaction records for financial auditing purposes (retained for up to 7 years).</li>
              <li>Data required to comply with legal obligations.</li>
            </ul>
            <p className="text-body">
              For more details, please refer to our <a href={Routes.privacy} className="text-accent hover:underline">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

AccountDeletionPage.getLayout = getLayoutWithFooter;
export default AccountDeletionPage;