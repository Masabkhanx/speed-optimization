import ProfileAddressGrid from '@/components/profile/profile-address';
import Card from '@/components/ui/cards/card';
import { useTranslation } from 'next-i18next';
import ProfileForm from '@/components/profile/profile-form';
import ProfileContact from '@/components/profile/profile-contact';
import Seo from '@/components/seo/seo';
import { useUser } from '@/framework/user';
import DashboardLayout from '@/layouts/_dashboard';
import Email from "next-auth/providers/email";
import ProfileUpdateEmail from "@/components/profile/profile-update-email";
import { getLayout } from '@/components/layouts/layout';
import Link from '@/components/ui/link';
export { getServerSideProps } from '@/framework/general.ssr';

const ProfilePage = () => {
  const { t } = useTranslation('common');
  const { me } : any = useUser();
  if (!me) return null;
  return (
    <>
      <Seo noindex={true} nofollow={true} />
      <div className="mx-auto w-full max-w-screen-lg overflow-hidden px-[20px] pb-0">
        <div className="mb-4 mt-8 t_help_card_box bg-white border-radius16">
          <div className="t_status_title mb-6">
                            <h4 className="text-xl font-semibold text-heading">  {t('profile-information')} </h4>
          </div>
          <ProfileForm user={me} />
         {/* <ProfileUpdateEmail user={me} /> */}
          {/* <ProfileContact
            userId={me.id}
            profileId={me.profile?.id!}
            contact={me.profile?.contact!}
          /> */}
          {/* <Card className="w-full">
          
        </Card> */}
        </div>
        <div className="t_order_footer_link_row text-center">
            <Link href="/" className="t_textLink_underline">
              {t('text-back-to-home')}
            </Link>
          </div>
        
      </div>
    </>
  );
};

ProfilePage.authenticationRequired = true;

ProfilePage.getLayout = getLayout;
export default ProfilePage;
