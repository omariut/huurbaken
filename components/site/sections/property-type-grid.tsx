import { Building2Icon, BuildingIcon, HomeIcon, LayersIcon, StoreIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { propertyTypes, type PropertyType } from "@/lib/lead-options";
import { Reveal } from "../reveal";

const icons: Record<PropertyType, typeof HomeIcon> = {
  single_family: HomeIcon,
  apartment: BuildingIcon,
  multi_family: Building2Icon,
  mixed_use: StoreIcon,
  portfolio: LayersIcon,
};

export async function PropertyTypeGrid({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const tType = await getTranslations("PropertyType");
  const tInfo = await getTranslations("PropertyTypeInfo");
  const Heading = headingLevel;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {propertyTypes.map((type, i) => {
        const Icon = icons[type];
        return (
          <Reveal key={type} delay={i * 0.05}>
            <li className="flex h-full gap-4 rounded-2xl border border-stone-200 bg-white p-5">
              <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brick" />
              <div className="space-y-1">
                <Heading className="text-lg">{tType(type)}</Heading>
                <p className="text-[0.95rem]">{tInfo(type)}</p>
              </div>
            </li>
          </Reveal>
        );
      })}
    </ul>
  );
}
