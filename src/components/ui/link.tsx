import classNames from 'classnames';
import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { useRouter } from 'next/router';
import type { UrlObject } from 'url';

export interface LinkProps extends NextLinkProps {
  className?: string;
  title?: string;
  target?: string;
  variant?: 'button';
  children?: React.ReactNode;
  preserveQuery?: boolean; // preserve select params from current route
  preserveParams?: string[]; // defaults to ['shop']
}

const Link: React.FC<LinkProps> = ({
  children,
  variant,
  title,
  target,
  className,
  preserveQuery = true,
  preserveParams = ['shop'],
  ...props
}) => {
  const router = useRouter();

  const paramsToPreserve = preserveQuery ? preserveParams : [];
  const preservedValues: Record<string, string> = {};

  paramsToPreserve.forEach((param) => {
    const value = router.query?.[param];
    if (typeof value === 'string' && value) {
      preservedValues[param] = value;
    } else if (Array.isArray(value) && value.length) {
      preservedValues[param] = value[0];
    }
  });

  let nextHref: string | UrlObject | undefined = props.href;
  const shouldAugmentQuery =
    nextHref &&
    Object.keys(preservedValues).length > 0 &&
    !(typeof nextHref === 'string' && nextHref.startsWith('#')) &&
    !(typeof nextHref === 'string' && /^(https?:)?\/\//i.test(nextHref));

  if (shouldAugmentQuery) {
    if (typeof nextHref === 'string') {
      const [pathname, rawSearch = ''] = nextHref.split('?');
      const existingParams = new URLSearchParams(rawSearch);
      const mergedQuery: Record<string, any> = {};
      existingParams.forEach((value, key) => {
        mergedQuery[key] = value;
      });
      Object.entries(preservedValues).forEach(([key, value]) => {
        if (mergedQuery[key] === undefined) {
          mergedQuery[key] = value;
        }
      });
      nextHref = { pathname, query: mergedQuery };
    } else {
      const nextQuery: Record<string, any> = { ...(nextHref.query ?? {}) };
      Object.entries(preservedValues).forEach(([key, value]) => {
        if (nextQuery[key] === undefined) {
          nextQuery[key] = value;
        }
      });
      nextHref = { ...nextHref, query: nextQuery };
    }
  }

  return (
    <NextLink
      {...props}
      href={nextHref ?? props.href}
      className={classNames(
        {
          "focus:ring-accent-700' inline-flex h-9 flex-shrink-0 items-center justify-center rounded border border-transparent bg-accent px-3 py-0 text-sm font-semibold leading-none text-light outline-none transition duration-300 ease-in-out hover:bg-accent-hover focus:shadow focus:outline-none focus:ring-1":
            variant === 'button',
        },
        className
      )}
      target={target}
      title={title}
    >
      {children}
    </NextLink>
  );
};

export default Link;
