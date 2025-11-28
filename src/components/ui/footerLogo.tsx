import { useState } from 'react';
import { Image } from '@/components/ui/image';
import cn from 'classnames';
import Link from '@/components/ui/link';
import { useGlobalSettings, useSettings } from '@/framework/settings';
import { SVGLoaderIcon } from '../icons/svg-loader';


const FooterLogo: React.FC<React.AnchorHTMLAttributes<{}>> = ({
  className,
  ...props
}) => {
  const {
    settings: { siteTitle },
  }: any = useSettings();

  const {
    globalSettings: { logo },
  }: any = useGlobalSettings();

  const [isLoading, setIsLoading] = useState(true);

  if (!logo?.original) return null;

  return (
    <Link href="/" className={cn('inline-flex', className)} {...props}>
      <span className="relative overflow-hidden"
        style={{ width: '190px', height:'130px', marginTop: '-40px' }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            {/* You can replace this with a spinner or custom loader */}
             <SVGLoaderIcon className="text-2xl" />
          </div>
        )}
        <Image
          src={logo.original}
          alt={siteTitle}
          fill
          sizes="(max-width: 768px) 100vw"
          loading="eager"
          className={cn('object-contain transition-opacity duration-300', {
            'opacity-0': isLoading,
            'opacity-100': !isLoading,
          })}
          onLoad={() => setIsLoading(false)}
        />
      </span>
    </Link>
  );
};

export default FooterLogo;
