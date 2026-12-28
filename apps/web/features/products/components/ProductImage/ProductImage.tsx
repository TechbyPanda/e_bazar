import Image, { type ImageProps } from "next/image";

// Next.js makes smaller copies only of our own files (public/images). An admin can link to a picture anywhere, and resizing
// any address would let our server fetch whatever someone types in. Those load as they are, straight into the shopper's browser.
export function ProductImage({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image {...props} src={src} unoptimized={!src.startsWith("/images/")} />;
}
