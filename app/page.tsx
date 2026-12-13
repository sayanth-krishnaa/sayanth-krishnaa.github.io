import React from "react";
import { getPortfolioData } from "@/lib/db";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

// Always fetch fresh data on request
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <div className="flex-1">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-black focus:p-3">Skip to content</a>
      <Navbar name={data.profile.name} />
      <main id="main-content">
      <HeroSection profile={data.profile} />
      <AboutSection profile={data.profile} services={data.services} projectCount={data.projects.length} skillCount={data.skills.length} />
      <SkillsSection skills={data.skills} />
      <ProjectsSection projects={data.projects} />
      <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
