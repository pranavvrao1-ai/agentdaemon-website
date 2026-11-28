type Props = {
  /** path without extension; `<src>.avif`, `<src>.webp` and `<src>-640.*` must exist in /public */
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes: string;
  priority?: boolean;
};

/** Pre-optimised AVIF/WebP image with fixed dimensions, so the layout never shifts while it loads. */
export function Picture({ src, width, height, alt, sizes, priority = false }: Props) {
  const set = (ext: string) => `${src}-640.${ext} 640w, ${src}.${ext} ${width}w`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${src}.webp`}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}
