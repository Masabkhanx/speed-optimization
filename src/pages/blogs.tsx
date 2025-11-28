import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { GetServerSideProps } from 'next';
import Seo from '@/components/seo/seo';
import { getLayoutWithFooter } from '@/components/layouts/layout-with-footer';
import BlogCard from '@/components/blog/blog-card';
import Categories from '@/components/blog/categories';
import Search from '@/components/blog/search';
import Pagination from '@/components/ui/pagination';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

type Image = {
  thumbnail: string;
  original: string;
  id: number;
  file_name: string;
};

type BlogAuthor = {
  name: string;
  avatar: Image[];
};

type BlogPost = {
  id: number;
  title: string;
  excerpt: string;
  image: Image[];
  category: string;
  date: string;
  readTime: string;
  author: BlogAuthor;
  slug: string;
};

type BlogCategory = {
  name: string;
  slug: string;
};

type BlogContent = {
  featuredPost: BlogPost;
  posts: BlogPost[];
  categories: BlogCategory[];
};

type BlogData = {
  id: number;
  title: string;
  language: string;
  content: BlogPost[];
  created_at: string;
  updated_at: string;
};

export default function BlogPage() {
  const { t } = useTranslation('blog');
  const [blogData, setBlogData] = useState<BlogData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const language = Cookies.get('NEXT_LOCALE') || router.locale || 'en';

  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/blog?language=${language}`
        );
        if (response.data) {
          setBlogData(response.data);
        }
      } catch (error) {
        console.error('Error fetching blog data:', error);
        toast.error(t('common:error-fetching-data'));
      } finally {
        setLoading(false);
      }
    };

    fetchBlogData();
  }, [language, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:loading')}</p>
      </div>
    );
  }

  if (!blogData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>{t('common:no-data-found')}</p>
      </div>
    );
  }

  const { title, content } = blogData;
  //const { featuredPost, posts, categories } = content;

  // Helper function to get the first image URL (original size)
  const getFirstImageUrl = (images: Image[]) => {
    return images?.[0]?.original || '';
  };

  // Helper function to get the first avatar URL (original size)
  const getFirstAvatarUrl = (author: BlogAuthor) => {
    return author.avatar?.[0]?.original || '';
  };

  return (
    <>
      <Seo title="Blog" url="blog" />
      <section className="mx-auto w-full max-w-1920 bg-light px-4 py-8 lg:py-10 lg:px-8 xl:py-14 xl:px-16 2xl:px-20">
        <header className="mb-10 sm:mt-2 lg:mb-14 xl:mt-4">
          <h1 className="mb-4 text-xl font-bold text-heading sm:mb-5 sm:text-3xl md:text-2xl 2xl:mb-7 2xl:text-4xl">
            {t(title)}
          </h1>
          {/* <p className="mx-auto max-w-3xl text-lg text-body-dark">
            {t('Insights, stories, and updates from our team')}
          </p> */}
        </header>

        {/* Featured Post */}
           {/* <span className="mb-3 inline-block text-sm font-semibold text-accent">
                  {t(featuredPost.category)}
                </span> */}
        {/* {featuredPost && (
          <div className="mb-16 rounded-xl bg-gray-50 p-6 md:p-10">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 md:pr-8">
             


                <h2 className="mb-4 text-2xl font-bold text-heading lg:text-3xl">
                  {t(featuredPost.title)}
                </h2>
                <p className="mb-6 text-body-dark">
                  <div dangerouslySetInnerHTML={{ __html: featuredPost.excerpt }} />
                </p>
                <div className="flex items-center">
                  <div className="mr-4 h-10 w-10 overflow-hidden rounded-full bg-gray-200">
                    {featuredPost.author.avatar && (
                      <img
                        src={getFirstAvatarUrl(featuredPost.author)}
                        alt={t(featuredPost.author.name)}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-heading">
                      {t(featuredPost.author.name)}
                    </p>
                    <p className="text-xs text-body">
                     



                      {new Date(featuredPost.date).toLocaleDateString()} · 5 {t('min read')}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6 md:mt-0 md:w-1/2">
                {featuredPost.image && (
                  <div className="aspect-w-16 aspect-h-9 overflow-hidden rounded-lg">
                    <img
                      src={getFirstImageUrl(featuredPost.image)}
                      alt={t(featuredPost.title)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )} */}
        {/* {new Date(featuredPost.date).toLocaleDateString()} · {featuredPost.readTime} {t('min read')} */}
        <div className="flex flex-col lg:flex-row">
          {/* Sidebar */}
          {/* <div className="order-2 mb-8 lg:order-1 lg:mb-0 lg:w-1/4 lg:pr-8">
            <div className="sticky top-24 space-y-8">
              <Search placeholder={t('search-placeholder')} />
              <Categories categories={categories.map(cat => ({
                ...cat,
                name: t(cat.name)
              }))} />
              <div className="rounded-lg bg-gray-50 p-6">
                <h3 className="mb-4 text-lg font-semibold text-heading">
                  {t('newsletter-title')}
                </h3>
                <p className="mb-4 text-sm text-body-dark">
                  {t('newsletter-description')}
                </p>
                <form className="space-y-3">
                  <input
                    type="email"
                    placeholder={t('email-placeholder')}
                    className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    type="submit"
                    className="w-full rounded bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {t('subscribe-button')}
                  </button>
                </form>
              </div>
            </div>
          </div> */}

          {/* Blog Posts Grid */}
          <div className="order-1 lg:order-2 lg:w-3/4">
            <div className="grid gap-8 sm:grid-cols-2 lg:gap-10">
              {content.map((post) => (
                <BlogCard
                  key={post.id}
                  title={t(post.title)}
                  excerpt={post.excerpt}
                  image={getFirstImageUrl(post.image)}
                  category={t(post.category)}
                  date={new Date(post.date).toLocaleDateString()}
                  readTime={`${post.readTime} ${t('min read')}`}
                  author={{
                    name: t(post.author.name),
                    avatar: getFirstAvatarUrl(post.author)
                  }}
                  slug={post.slug}
                />
              ))}
            </div>

            {/* <div className="mt-16 flex justify-center">
              <Pagination
                total={10}
                current={1}
                onChange={() => {}}
                className="pagination"
              />
            </div> */}
          </div>
        </div>
      </section>
    </>
  );
}

BlogPage.getLayout = getLayoutWithFooter;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale!, ['common', 'blog'])),
    },
  };
};