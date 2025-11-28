import { RadioGroup } from '@headlessui/react';
import { useAtom } from 'jotai';
import ScheduleCard from './schedule-card';
import { deliveryTimeAtom } from '@/store/checkout';
import { useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { useShopDetails } from '@/framework/settings';
import { isArray, isEmpty } from 'lodash';
import classNames from 'classnames';
import { useRouter } from 'next/router';
interface ScheduleProps {
  label: string;
  className?: string;
  count?: number;
}

export const ScheduleGrid: React.FC<ScheduleProps> = ({
  label,
  className,
  count,
}) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const shop_Id = (router.query.shop as string) || '1';
  
  /*const {
    settings: { deliveryTime: schedules },

  }: any = useShopSettings(shop_Id);*/
  const { shopDetails: shopsettings } = useShopDetails(shop_Id);
  
// safely extract deliveryTime into schedules
  const schedules = shopsettings?.settings?.deliveryTime ?? [];
  
  const [selectedSchedule, setSchedule] = useAtom(deliveryTimeAtom);
  useEffect(() => {
    if (!isEmpty(schedules) && isArray(schedules)) {
      setSchedule(schedules[0]);
    }
  }, [schedules]);
  return (
    <div className={className}>
      <div className="mb-5 flex items-center justify-between md:mb-8">
        <div className="flex items-center space-x-3 rtl:space-x-reverse md:space-x-4">
          {count && (
            <button style={{cursor: 'none'}} className="flex h-8 w-8 items-center justify-center rounded-full text-base text-light lg:text-xl">
              {count}
            </button>
          )}
          {/* <p className="text-lg capitalize text-heading lg:text-xl text-red-500">
  {label}
  <span className="text-red-500 ml-1">*</span>
</p> */}
<p
  className={classNames(
    'text-lg capitalize lg:text-xl',
    !selectedSchedule ? 'text-red-500' : 'text-heading'
  )}
>
  {label}
  {!selectedSchedule && <span className="text-red-500 ml-1">*</span>}
</p>

        </div>
      </div>

      {schedules && schedules?.length ? (
        <RadioGroup value={selectedSchedule} onChange={setSchedule}>
          <RadioGroup.Label className="sr-only">{label}</RadioGroup.Label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {schedules?.map((schedule: any, idx: number) => (
              <RadioGroup.Option value={schedule} key={idx}>
                {({ checked }) => (
                  <ScheduleCard checked={checked} schedule={schedule} />
                )}
              </RadioGroup.Option>
            ))}
          </div>
        </RadioGroup>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <span className="relative rounded border border-border-200 bg-gray-100 px-5 py-6 text-center text-base">
            {t('text-no-delivery-time-found')}
          </span>
        </div>
      )}
    </div>
  );
};
export default ScheduleGrid;
