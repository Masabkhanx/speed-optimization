export function setFavicon(faviconUrl: string) {
    if (!faviconUrl) return;

    // Remove any existing favicons
    const links = document.querySelectorAll("link[rel*='icon']");
    links.forEach((link) => link.parentNode?.removeChild(link));

    // Create new favicon link
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = faviconUrl;

    // Optional: Detect file type from extension
    if (faviconUrl.endsWith('.png')) {
        link.type = 'image/png';
    } else if (faviconUrl.endsWith('.svg')) {
        link.type = 'image/svg+xml';
    } else {
        link.type = 'image/x-icon'; // default for .ico
    }

    document.head.appendChild(link);
}
  