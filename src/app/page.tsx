import FeaturedJobs from "@/components/Featured/FeaturedJobs";
import CareerCTA from "@/components/home/Career";

import HeroSection from "@/components/home/HeorSection";
import HowItWorks from "@/components/home/HowItWorks";
import LatestJobs from "@/components/home/LatestJobs";
import TopCompanies from "@/components/home/TopCompanies";
import React from "react";

const HomePage = () => {
  return (
    <div>
      <HeroSection />
      <TopCompanies />
      <LatestJobs />
      <FeaturedJobs />
      <HowItWorks />
      <CareerCTA />
    </div>
  );
};

export default HomePage;
