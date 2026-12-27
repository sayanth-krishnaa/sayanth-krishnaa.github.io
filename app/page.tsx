import React from "react";
import { getPortfolioData } from "@/lib/db";
import Navbar from "@/components/Navbar";
import ScrollMotion from "@/components/ScrollMotion";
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
    <>
      <ScrollMotion />
      <Navbar name={data.profile.name} />
      <main id="main">
        <HeroSection profile={data.profile} skills={data.skills} services={data.services} />
        <AboutSection profile={data.profile} services={data.services} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} githubUrl={data.profile.github} />
        <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </>
  );
}
