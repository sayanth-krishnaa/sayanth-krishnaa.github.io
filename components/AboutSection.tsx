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
      <p className="mt-5 max-w-[68ch] text-lg leading-[30px] text-ink-2">
        {profile.aboutFull || profile.aboutShort}
      </p>

      {services.length > 0 && (
        <>
          <h3 className="mt-14 text-lg font-medium leading-7">Services</h3>
          <ul className="mt-5 space-y-6">
            {services.map((service) => (
              <li key={service.id} className="flex gap-4">
                <span className="tile">
                  <ServiceIcon icon={service.icon} />
                </span>
                <div>
                  <h4 className="text-base font-medium leading-6">{displayName(service.title)}</h4>
                  <p className="mt-0.5 max-w-[64ch] text-[15px] leading-6 text-ink-3">
                    {service.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
