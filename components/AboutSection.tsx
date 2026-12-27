import React from "react";
import { ExploreService, Profile } from "@/types/portfolio";
import { displayName } from "@/lib/display";
import Section from "@/components/Section";
import ServiceIcon from "@/components/ServiceIcon";

interface AboutSectionProps {
  profile: Profile;
  services: ExploreService[];
}

export default function AboutSection({ profile, services }: AboutSectionProps) {
  return (
    <Section id="about" title="About">
      <p data-reveal="read" className="text-xl leading-8 sm:text-2xl sm:leading-9">
        {profile.aboutFull || profile.aboutShort}
      </p>

      {services.length > 0 && (
        <>
          <h3 className="mt-14 text-lg font-medium leading-7">Services</h3>
          <ul className="mt-3">
            {services.map((service) => (
              <li
                key={service.id}
                data-reveal="rise"
                className="grid grid-cols-[24px_1fr] gap-x-4 gap-y-1 border-t-hair border-line-strong py-5 sm:grid-cols-[24px_160px_1fr]"
              >
                <span className="grid h-6 place-items-center">
                  <ServiceIcon icon={service.icon} />
                </span>
                <h4 className="text-base font-medium leading-6">{displayName(service.title)}</h4>
                <p className="col-start-2 text-[15px] leading-6 text-ink-3 sm:col-start-3">
                  {service.description}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
