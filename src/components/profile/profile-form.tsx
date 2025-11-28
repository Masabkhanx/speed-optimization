import Button from '@/components/ui/button';
import Card from '@/components/ui/cards/card';
import FileInput from '@/components/ui/forms/file-input';
import Input from '@/components/ui/forms/input';
import TextArea from '@/components/ui/forms/text-area';
import { useTranslation } from 'next-i18next';
import pick from 'lodash/pick';
import { Form } from '@/components/ui/forms/form';
import { useUpdateUser } from '@/framework/user';
import type { UpdateUserInput, User } from '@/types';
import ProfileContact from './profile-contact';
import ProfileAddressGrid from './profile-address';
import ProfileChangePassword from './profile-change-password';
import PhoneInput from '../ui/forms/phone-input';
import { Controller } from 'react-hook-form';
import Select from '@/components/ui/select/select';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../framework/rest/client/api-endpoints';

const ProfileForm = ({ user }: { user: User }) => {
  const { t } = useTranslation('common');
  const { mutate: updateProfile, isLoading } = useUpdateUser();
  const [currencies, setCurrencies] = useState([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(true);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}${API_ENDPOINTS.CURRENCIES}`)
      .then((response) => {
        setCurrencies(response.data);
        setLoadingCurrencies(false);
      });
  }, []);

  const currencyOptions = currencies?.filter((x: any) => x.is_active).map((currency: any) => ({
    label: currency.name,
    value: currency.code,
  }));
 
  function onSubmit(values: UpdateUserInput) {
     console.log(" Form Submitted Values:", values);
    if (!user) return false;

    updateProfile({
      id: user.id,
      name: values.name,
      ...(values.email !== user.email && { email: values.email }),
      profile: {
        id: user?.profile?.id,
        avatar: values?.profile?.avatar,
        contact: values?.profile?.contact, // ✅ Save contact
        user_currency: values?.profile?.user_currency,
      },
    });
  }

  return (
   <Form<UpdateUserInput>
      onSubmit={onSubmit}
      useFormProps={{
  defaultValues: {
    name: user?.name,
    email: user?.email,
    profile: {
      avatar: user?.profile?.avatar,
      contact: user?.profile?.contact || '',
      user_currency: user?.profile?.user_currency || '',
    },
  },
}}
      /*useFormProps={{
        ...(user && {
          defaultValues: pick(user, ['name','email', 'profile.avatar']),
        }),
      }}*/
    >
      {({ register, control }) => (
          <>
            <div>
              <div className="w-full">
                <div className="mb-5">
                  <FileInput control={control} name="profile.avatar" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <Input
                    className="flex-1"
                    label={t('text-name')}
                    {...register('name')}
                    variant="outline"
                  />

                  <Input
                    className="flex-1"
                    label={t('text-email')}
                    {...register('email')}
                    variant="outline"
                    disabled={!!isLoading}
                  />
                  {/* {!loadingCurrencies && (
                    <Select
                      className="flex-1"
                      label={t('text-currency')}
                      name="profile.user_currency"
                      control={control}
                      options={currencyOptions}
                      isSearchable={false}
                    />
                  )} */}
             
                  <div className="flex w-full flex-col">
                    <p className="mb-3 block text-sm font-semibold leading-none text-body-dark">
                      {t('text-contact-number')}
                    </p>
                    <div className="grid grid-cols-1">
                      <Controller
                        control={control}
                        name="profile.contact"
                        defaultValue={user?.profile?.contact || ''}
                        render={({ field }) => (
                          <PhoneInput
                            country="us"
                            value={field.value}
                            onChange={field.onChange}
                            inputClass="!p-0 ltr:!pr-4 rtl:!pl-4 ltr:!pl-14 rtl:!pr-14 !flex !items-center !w-full !appearance-none !transition !duration-300 !ease-in-out !text-heading !text-sm focus:!outline-none focus:!ring-0 !border !border-border-base !rounded focus:!border-accent !h-12"
                            dropdownClass="focus:!ring-0 !border !border-border-base !shadow-350"
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex w-full flex-col">
                    <p className="mb-3 block text-sm font-semibold leading-none text-body-dark">
                      {t('text-profile-currency')}
                    </p>
                    <div className="grid grid-cols-1">
                    <Controller
  control={control}
  name="profile.user_currency"
  render={({ field }) => (
    <Select
      {...field}
      options={currencyOptions}
      isSearchable={false}
      // ensures only value is stored in form, not whole object
      getOptionValue={(option) => option.value}
      getOptionLabel={(option) => option.label}
      value={currencyOptions.find(
        (option) => option.value === field.value
      ) || null}
      onChange={(selected) => field.onChange(selected?.value)}
    />
  )}
/>
 </div>
 </div>
                </div>

                  
              
                {/* <TextArea
                label={t('text-bio')}
                //@ts-ignore
                {...register('profile.bio')}
                variant="outline"
                className="mb-5"
              /> */}

                <div className="t_saprator"></div>

                <ProfileAddressGrid
                  userId={user.id}
                  //@ts-ignore
                  className="mb-5"
                  addresses={user.address}
                  label={t('text-addresses')}
                />
                <div className="t_saprator"></div>

                <ProfileChangePassword userId={user.id} />

                <div className="justify-center flex w-full mt-8 mb-0">
                  <div className="w-full md:w-[50%]">
                    <div className="content-center flex items-center justify-center">
                      <Button
                        className="w-[50%]"
                        loading={isLoading}
                        disabled={isLoading}
                      >
                        {t('text-save')}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
    </Form>
  );
};

export default ProfileForm;