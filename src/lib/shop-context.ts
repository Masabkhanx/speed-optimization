import Cookies from 'js-cookie';

export const SHOP_ID_COOKIE = 'shopId';
export const SHOP_SLUG_COOKIE = 'shopSlug';

export function setShopContext(id: string | number, slug?: string) {
  const shopId = String(id);
  Cookies.set(SHOP_ID_COOKIE, shopId, { expires: 365 });
  if (slug) {
    Cookies.set(SHOP_SLUG_COOKIE, slug, { expires: 365 });
  }
}

export function clearShopContext() {
  Cookies.remove(SHOP_ID_COOKIE);
  Cookies.remove(SHOP_SLUG_COOKIE);
}

export function getShopIdFromCookies(): string | undefined {
  return Cookies.get(SHOP_ID_COOKIE);
}

export function getShopSlugFromCookies(): string | undefined {
  return Cookies.get(SHOP_SLUG_COOKIE);
}

export async function resolveSlugToId(slug: string): Promise<{ id?: string; slug?: string }> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/shops/${encodeURIComponent(slug)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.id) return { id: String(data.id), slug: data?.slug ?? slug };
    }
  } catch (_) {}
  return {};
}

// Applies URL ?shop=(id|slug) to cookies. Returns true if applied.
export async function applyShopFromUrlParam(
  value: string
): Promise<{ applied: boolean; id?: string; slug?: string }> {
  if (!value) return { applied: false };

  // numeric: treat as id
  if (/^\d+$/.test(value)) {
    if (value === '1') {
      clearShopContext();
      return { applied: true, id: '1' };
    }
    setShopContext(value);
    return { applied: true, id: String(value) };
  }

  // slug: resolve to id
  const { id, slug } = await resolveSlugToId(value);
  if (id) {
    setShopContext(id, slug ?? value);
    return { applied: true, id, slug: slug ?? value };
  }
  return { applied: false };
}
