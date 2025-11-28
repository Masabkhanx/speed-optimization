import dynamic from 'next/dynamic'
import { memo } from 'react'
import { kebabCase } from 'lodash';

type IconProps = {
  iconName: string;
  [key: string]: any;
};

const CategoryIconLoader = ({ iconName, ...rest }: IconProps) => {
  if (!iconName) return null;

  const iconFileName = kebabCase(iconName);

  const Icon = dynamic(
    () =>
      import(`@/components/icons/category/${iconFileName}`).catch(() =>
        import(`@/components/icons/groups/${iconFileName}`)
      ),
    {
      loading: () => <span>...</span>,
    }
  );

  return <Icon {...rest} />;
};

export default memo(CategoryIconLoader);