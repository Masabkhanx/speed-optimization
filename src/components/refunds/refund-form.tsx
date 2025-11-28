import Button from '@/components/ui/button';
import FileInput from '@/components/ui/forms/file-input';
import { Form } from '@/components/ui/forms/form';
import Label from '@/components/ui/forms/label';
import TextArea from '@/components/ui/forms/text-area';
import Input from '@/components/ui/forms/input';
import Select from '@/components/ui/select/select';
import { useModalState } from '@/components/ui/modal/modal.context';
import { useCreateRefund } from '@/framework/order';
import { useRefundReason } from '@/framework/refund';
import { useTranslation } from 'next-i18next';
import * as yup from 'yup';
import { Controller } from 'react-hook-form';
import { Attachment } from '@/types';
import Link from 'next/link';

interface Props {
  loading: boolean;
  onSubmit: (values: any) => void;
}

interface FormValues {
  title: string;
  refund_reason?: any;
  description: string;
  images: Attachment[];
}

const refundFormSchema: any = yup.object().shape({
  description: yup.string().required('error-description-required'),
  title: yup.string(),
});

const CreateRefund = () => {
  const { t } = useTranslation('common');
  const { refundReasons, isLoading: loading } = useRefundReason();
  const { createRefundRequest, isLoading } = useCreateRefund();
  const { data } = useModalState();

  const options = refundReasons?.map((item) => ({
    value: item?.id,
    label: item?.name,
  }));

  function handleRefundRequest({
    title,
    description,
    images,
  }: FormValues) {
    const defaultReasonId = (Array.isArray(refundReasons)
      ? (refundReasons as any[]).find((r) => String((r?.name || '')).toLowerCase() === 'others')?.id || (refundReasons as any[])[0]?.id
      : undefined) as any;
    createRefundRequest({
      order_id: data,
      title,
      description,
      refund_reason_id: defaultReasonId,
      images,
    });
  }

  return (
    <div className="flex h-full min-h-screen w-screen flex-col justify-center bg-light py-6 px-5 sm:p-8 md:h-auto md:min-h-0 md:max-w-[480px] md:rounded-xl">
      <h1 className="mb-5 text-lg font-semibold text-center text-heading sm:mb-6">
        {t('text-add-new')} {t('text-refund')}
      </h1>

      <Form<FormValues>
        onSubmit={handleRefundRequest}
        validationSchema={refundFormSchema}
      >
        {({ register, control, formState: { errors } }) => (
          <>
            {/* refund_reason field commented out */}

            <TextArea
              label={t('text-description')}
              {...register('description')}
              variant="outline"
              className="mb-5"
              error={t(errors.description?.message!)}
            />
            <div className="mb-2">
              <Label htmlFor="images">{t('text-product-image')}</Label>
              <FileInput control={control} name="images" multiple={true} />
            </div>
            <div className="mb-8">
              <p className="text-body">
                {t('text-requesting-a-refund')}{' '}
                <Link
                  href="/customer-refund-policies"
                  className="text-accent hover:underline"
                  target="_blank"
                >
                  {t('text-please-read-our-policies-first')}
                </Link>
              </p>
            </div>
            <div className="mt-8">
              <Button
                className="w-full h-11 sm:h-12"
                loading={isLoading}
                disabled={isLoading}
              >
                {t('text-submit')}
              </Button>
            </div>
          </>
        )}
      </Form>
    </div>
  );
};

export default CreateRefund;

