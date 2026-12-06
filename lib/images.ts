// Free Unsplash photos (Unsplash License), hotlinked from images.unsplash.com
// as Unsplash's guidelines prefer. Credits are rendered next to each image
// and listed in the README. The ?w=1600 source keeps next/image from
// fetching the multi-megapixel original before resizing.
export type SitePhoto = {
  src: string;
  width: number;
  height: number;
  photographer: string;
  profileUrl: string;
  pageUrl: string;
};

export const photos = {
  hero: {
    src: "https://images.unsplash.com/photo-1679132607194-2919df5a5f2a?auto=format&fit=max&w=1600&q=80",
    width: 5968,
    height: 3978,
    photographer: "Ries Bosch",
    profileUrl: "https://unsplash.com/@ries_bosch",
    pageUrl: "https://unsplash.com/photos/mwsKf7z7CoI",
  },
  keys: {
    src: "https://images.unsplash.com/photo-1733244766159-f58f4184fd38?auto=format&fit=max&w=1600&q=80",
    width: 3000,
    height: 2001,
    photographer: "Jakub Żerdzicki",
    profileUrl: "https://unsplash.com/@jakubzerdzicki",
    pageUrl: "https://unsplash.com/photos/3HfGnyPfWqQ",
  },
  building: {
    src: "https://images.unsplash.com/photo-1743349544985-bce683b316cd?auto=format&fit=max&w=1600&q=80",
    width: 6000,
    height: 3376,
    photographer: "Tom Kühnel",
    profileUrl: "https://unsplash.com/@tom7kuehnel",
    pageUrl: "https://unsplash.com/photos/qzgw93YsuAs",
  },
  livingRoom: {
    src: "https://images.unsplash.com/photo-1585803114088-cd027272106a?auto=format&fit=max&w=1600&q=80",
    width: 6720,
    height: 4480,
    photographer: "Benjamin Hershey",
    profileUrl: "https://unsplash.com/@benhersheyloves",
    pageUrl: "https://unsplash.com/photos/7vYn0kIq4Kw",
  },
  canal: {
    src: "https://images.unsplash.com/photo-1763274939549-e048f1edf61b?auto=format&fit=max&w=1600&q=80",
    width: 6000,
    height: 4000,
    photographer: "Ahmet Azakli",
    profileUrl: "https://unsplash.com/@blazearth",
    pageUrl: "https://unsplash.com/photos/W6MI-0Pq9mQ",
  },
} satisfies Record<string, SitePhoto>;
