"use client";

import { getImageProps } from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";

const PHONE_LAYOUT = "(max-width: 428px)";
const CURRENCY = "KM";

export default function Pricing() {
  const { language } = useLanguage();

  const { props: phone } = getImageProps({
    src: tr.pricing.imageSrcSmall[language],
    alt: "",
    width: 428,
    height: 620,
  });
  const { props: image } = getImageProps({
    src: tr.pricing.imageSrcLarge[language],
    alt: "",
    width: 480,
    height: 600,
  });

  return (
    <section id="pricing" className="pricing-section">

      <div className="section-header">
        <h2 className="section-heading pricing-heading">{tr.pricing.heading[language]}</h2>
      </div>

      <div className="pricing-card">
        <picture className="pricing-picture">
          <source media={PHONE_LAYOUT} srcSet={phone.srcSet} width={phone.width} height={phone.height} />
          <img {...image} alt="" className="pricing-image" />
        </picture>
      </div>

      <div className="visually-hidden">
        <h3>{tr.pricing.category[language]}</h3>
        <ul>
          {tr.pricing.services.map(({ name, price }) => (
            <li key={name.English}>
              {name[language]}: {price} {CURRENCY}
            </li>
          ))}
        </ul>
      </div>

    </section>
  );
}
