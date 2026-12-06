import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { SitePhoto } from "@/lib/images";
import { cn } from "@/lib/utils";

type PhotoProps = {
  photo: SitePhoto;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
};

// next/image with a visible Unsplash credit, as the license requests.
export async function Photo({
  photo,
  alt,
  sizes,
  priority,
  className,
  imageClassName,
}: PhotoProps) {
  const t = await getTranslations("Common");

  return (
    <figure className={cn("relative overflow-hidden rounded-2xl bg-stone-200", className)}>
      <Image
        src={photo.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
      <figcaption className="absolute bottom-2 right-2 rounded bg-ink/60 px-2 py-0.5 text-[0.7rem] text-stone backdrop-blur-sm">
        <a href={photo.pageUrl} className="hover:underline" rel="noopener" target="_blank">
          {t("photoBy", { name: photo.photographer })}
        </a>
      </figcaption>
    </figure>
  );
}
