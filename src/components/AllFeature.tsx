"use client";
import React from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
const FeatureLottie = dynamic(() => import("./FeatureLottie"), { ssr: false });
import FadeInWhenVisible from "./Animation";
import { featureContent } from "../data/constants";
const AllFeature = () => {
  return (
    <div className="bg-white px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div>
          <div className="text-[14px] font-normal text-amber-600 tracking-[4px] uppercase leading-[20px] text-left font-promixa">
            {featureContent.featureTitle}
          </div>
          <div className="text-[48px] font-semibold text-amber-700 tracking-[-1px] leading-[58px] mt-3 text-left">
            {featureContent.mainHeading}
          </div>
          <div className="font-promixa text-amber-500 text-[20px] font-light text-left mt-2">
            {featureContent.subHeading}
          </div>
        </div>
        {featureContent.feature.map((feature, index) => (
          <FadeInWhenVisible key={index}>
            <div className={`flex flex-col md:flex-row ${index % 2 === 0 ? '' : 'md:flex-row-reverse'} items-start md:items-center gap-6 mt-8 h-full`}>
              <div className="w-full md:w-1/2 h-full">
                {index === 0 ? (
                  <FeatureLottie src="/assets/lottieFiles/Teacher.json" />
                ) : index === 1 ? (
                  <FeatureLottie src="/assets/lottieFiles/Teacher%20Pythagoras%20Theorem.json" />
                ) : index === 2 ? (
                  <FeatureLottie src="/assets/lottieFiles/BooQoo%20Lottie%20Learning%20Path.json" />
                ) : index === 3 ? (
                  <FeatureLottie src="/assets/lottieFiles/chatbot.json" />
                ) : (
                  <Image
                    src={feature.img}
                    alt={feature.title}
                    className="imgHeight rounded-xl shadow"
                    style={{ objectFit: "cover", width: "100%" }}
                  />
                )}
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center items-start">
                <div className="text-amber-600 font-semibold text-[32px] md:text-[36px] leading-[42px] md:leading-[46px]">
                  {feature.title}
                </div>
                <div className="font-promixa text-gray-500 text-[18px] leading-[26px] md:leading-[28px] font-normal mt-5">
                  {feature.description}
                </div>
              </div>
            </div>
          </FadeInWhenVisible>
        ))}
        {/* Additional features added inline */}
        <FadeInWhenVisible>
          <div className={`flex flex-col md:flex-row items-start md:items-center gap-6 mt-8 h-full`}>
            <div className="w-full md:w-1/2 h-full">
              <FeatureLottie src="/assets/lottieFiles/avatar.json" />
            </div>
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start">
              <div className="text-amber-600 font-semibold text-[32px] md:text-[36px] leading-[42px] md:leading-[46px]">
                Personalized Persona
              </div>
              <div className="font-promixa text-gray-500 text-[18px] leading-[26px] md:leading-[28px] font-normal mt-5">
                Create and customize learning avatars that guide students through lessons and adapt to their learning pace.
              </div>
            </div>
          </div>
        </FadeInWhenVisible>

        <FadeInWhenVisible>
          <div className={`flex flex-col md:flex-row md:flex-row-reverse items-start md:items-center gap-6 mt-8 h-full`}>
            <div className="w-full md:w-1/2 h-full">
              <FeatureLottie src="/assets/lottieFiles/story icon.json" />
            </div>
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start">
              <div className="text-amber-600 font-semibold text-[32px] md:text-[36px] leading-[42px] md:leading-[46px]">
                Interactive Stories
              </div>
              <div className="font-promixa text-gray-500 text-[18px] leading-[26px] md:leading-[28px] font-normal mt-5">
                Engage learners with branching stories and scenarios that reinforce concepts through play and exploration.
              </div>
            </div>
          </div>
        </FadeInWhenVisible>
      </div>
    </div>
  );
};

export default AllFeature;
