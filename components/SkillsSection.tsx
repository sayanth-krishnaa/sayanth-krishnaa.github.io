import React from "react";
import { Skill, SkillCategory } from "@/types/portfolio";
import { displayName } from "@/lib/display";
import Section from "@/components/Section";
import SkillIcon from "@/components/SkillIcon";

const GROUPS: { category: SkillCategory; title: string }[] = [
  { category: "using-now", title: "Using now" },
  { category: "learning", title: "Learning" },
  { category: "other", title: "Other skills" },
];

export default function SkillsSection({ skills }: { skills: Skill[] }) {
  return (
    <Section id="skills" title="Skills">
      {GROUPS.map(({ category, title }) => {
        const group = skills.filter((skill) => skill.category === category);
        if (group.length === 0) return null;
        return (
          <div key={category} className="mt-10 first-of-type:mt-8">
            <h3 className="text-lg font-medium leading-7">{title}</h3>
            <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
              {group.map((skill) => (
                <li key={skill.id} className="flex min-w-0 items-center gap-3">
                  <span className="tile">
                    <SkillIcon icon={skill.icon} />
                  </span>
                  <span className="min-w-0 break-words text-[15px] leading-5">
                    {displayName(skill.name)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </Section>
  );
}
