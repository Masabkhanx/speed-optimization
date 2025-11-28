import { Element, Link } from 'react-scroll';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Image } from '@/components/ui/image';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { AndroidIcon, AppleIcon, WindowIcon } from '@/components/icons/devices';

type DeviceModel = {
    id: string;
    name: string;
    modelNumber?: string;
    year?: string;
    note?: string;
};

type DeviceCategory = {
    id: string;
    name: string;
    models: DeviceModel[];
    note?: string;
};

type Brand = {
    id: string;
    name: string;
    brandIcon: any;
    categories: DeviceCategory[];
    note?: string;
};

type DevicesData = {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    language: string;
    brands: Brand[];
};

function makeTitleToDOMId(title: string) {
    return title.toLowerCase().split(' ').join('_');
}

export default function SupportedDevicePage() {
    const { t } = useTranslation('common');
    const router = useRouter();
    const [data, setData] = useState<DevicesData | null>(null);
    const [loading, setLoading] = useState(true);
    const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';


    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/supported-devices?language=${language}`
                );

                if (response.data) {
                    setData(response.data);
                }
            } catch (error) {
                console.error('Error fetching supported devices data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [language]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p>{t('common:loading')}</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p>{t('common:no-data-found')}</p>
            </div>
        );
    }

    const { title, subtitle, description, brands } = data;

    return (
        <>
            <Seo title={title} url="devices" />
            <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
                <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
                    <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-lg text-body-dark">
                            {subtitle}
                        </p>
                    )}
                </header>

                {/* Disclaimer */}
                {description && (
                    <div className="mb-10 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm italic text-body">{description}</p>
                    </div>
                )}

                <div className="flex flex-col md:flex-row">
                    {/* Brand Navigation */}
                    <nav className="mb-8 md:mb-0 md:w-72 xl:w-3/12">
                        <ol className="sticky z-10 md:top-16 lg:top-22">
                            {brands?.map((brand) => (
                                <li key={brand.id}>
                                    <Link
                                        spy={true}
                                        offset={-120}
                                        smooth={true}
                                        duration={500}
                                        to={makeTitleToDOMId(brand.name)}
                                        activeClass="text-sm lg:text-base text-heading font-semibold"
                                        className="inline-flex cursor-pointer py-3 uppercase text-sub-heading"
                                    >
                                        {brand.name}
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </nav>

                    {/* Main Content */}
                    <div className="md:w-9/12 md:pb-10 ltr:md:pl-8 rtl:md:pr-8">
                        {brands?.map((brand) => (
                            <Element
                                key={brand.id}
                                name={makeTitleToDOMId(brand.name)}
                                className="mb-16"
                            >
                                <h2 className="mb-6 text-lg font-bold text-heading md:text-xl lg:text-2xl">
                                    {brand.name}
                                </h2>

                                {brand.note && (
                                    <div className="mb-4 p-3 bg-gray-50 rounded">
                                        <p className="text-sm text-body">{brand.note}</p>
                                    </div>
                                )}

                                {brand.categories?.map((category) => (
                                    <div key={category.id} className="mb-8 pl-4 border-l-2 border-accent">
                                        <h3 className="mb-4 text-md font-semibold text-heading md:text-lg">
                                            {category.name}
                                        </h3>

                                        {category.models?.length > 0 && (
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                                {category.models.map((model) => (
                                                    <div key={model.id} className="p-4 border rounded-lg bg-gray-50">
                                                        <div className='flex'>
                                                            {brand.brandIcon?.thumbnail && (
                                                                <div className="relative w-6 h-6"> {/* Set height explicitly for fill to work */}
                                                                    <Image
                                                                        src={brand.brandIcon.thumbnail}
                                                                        alt={brand.name || 'Brand Icon'}
                                                                        fill
                                                                        quality={100}
                                                                        className="object-contain rounded"
                                                                        sizes="(max-width: 768px) 100vw"
                                                                    />
                                                                </div>
                                                            )}


                                                            <h4 className="font-medium text-heading ml-1">{model.name}</h4>
                                                        </div>

                                                        {model.modelNumber && (
                                                            <p className="text-sm text-body mt-1">
                                                                <span className="font-medium">Model:</span> {model.modelNumber}
                                                            </p>
                                                        )}

                                                        {model.year && (
                                                            <p className="text-sm text-body mt-1">
                                                                <span className="font-medium">Year:</span> {model.year}
                                                            </p>
                                                        )}

                                                        {model.note && (
                                                            <p className="text-sm text-body mt-2 italic">{model.note}</p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}


                                        {category.note && (
                                            <div className="mt-2 p-3 bg-gray-50 rounded">
                                                <p className="text-sm text-body">{category.note}</p>
                                            </div>
                                        )}

                                    </div>
                                ))}
                            </Element>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}

SupportedDevicePage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
    return {
        props: {
            ...(await serverSideTranslations(locale!, ['common', 'Impact1'])),
        },
    };
};





