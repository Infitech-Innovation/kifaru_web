export function getMediaUrl(src: string) {
  if (!src || src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) {
    return src;
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBaseUrl || !src.startsWith("/")) {
    return src;
  }

  const baseUrl = new URL(apiBaseUrl);
  return `${baseUrl.origin}${src}`;
}
