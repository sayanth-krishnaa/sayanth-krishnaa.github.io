"use client";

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

/** Stacked outlines give each keycap a solid, rounded side in real 3D space. */
const LAYERS = [0, 1, 2, 3, 4, 5, 6];

function Keycap({ skill }: { skill: Skill }) {
  return (
    <li className="key" data-lit={skill.category === "using-now" || undefined}>
      <div className="key-body">
        {LAYERS.map((layer) => (
          <span
            key={layer}
            aria-hidden="true"
            className="key-layer"
            style={{ "--layer": layer } as React.CSSProperties}
          />
        ))}
        <div className="key-top">
          <SkillIcon icon={skill.icon} />
          <span className="break-words text-[13px] font-medium leading-4">
            {displayName(skill.name)}
          </span>
        </div>
      </div>
    </li>
  );
}

export default function SkillsSection({ skills }: { skills: Skill[] }) {
  const lean = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const board = event.currentTarget.style;
    board.setProperty("--lean-x", `${((event.clientY - box.top) / box.height - 0.5) * -10}deg`);
    board.setProperty("--lean-y", `${((event.clientX - box.left) / box.width - 0.5) * 12}deg`);
  };
  const settle = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--lean-x", "0deg");
    event.currentTarget.style.setProperty("--lean-y", "0deg");
  };

  return (
    <Section id="skills" title="Skills" stacked>
      <div className="keyboard" onPointerMove={lean} onPointerLeave={settle}>
        <div className="keyboard-deck">
          {GROUPS.map(({ category, title }) => {
            const group = skills.filter((skill) => skill.category === category);
            if (group.length === 0) return null;
            return (
              <div key={category} className="keyboard-group">
                <h3 className="text-[15px] font-medium leading-6 text-ink-2">{title}</h3>
                <ul className="keyboard-row">
                  {group.map((skill) => (
                    <Keycap key={skill.id} skill={skill} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
