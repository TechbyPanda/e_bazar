import Image, { type ImageProps } from "next/image";

// The host allowed in next.config.js (images.remotePatterns).
const RESIZABLE_PREFIX = "https://picsum.photos/";

// An admin can link to a picture anywhere. Next.js resizes only hosts we approved: resizing any address would let
// it fetch whatever someone types in. Other pictures load as they are, straight into the shopper's browser.
export function ProductImage({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image {...props} src={src} unoptimized={!src.startsWith(RESIZABLE_PREFIX)} />;
}
