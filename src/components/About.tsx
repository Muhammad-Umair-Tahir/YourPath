import Image from "next/image";
import BG from "../../public/assets/images/hero/aboutUs/BG.png";
import ai1 from "../../public/assets/images/hero/aboutUs/ai1.png";
import ai2 from "../../public/assets/images/hero/aboutUs/ai2.png";
import ai3 from "../../public/assets/images/hero/aboutUs/ai3.png";
import ai4 from "../../public/assets/images/hero/aboutUs/ai4.png";
import {AboutContent} from "@/data/constants";
import {Box} from "@mui/material";

const About = () => {
  return (
    <div className="mx-0 px-0" id="about">
      <div className="p-2 md:p-10">
        {/* Title and Subtitle */}
        <Box>
          <h2 className="text-center text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium uppercase tracking-wider font-promixa text-black mt-6">
            {AboutContent.featureTitle}
          </h2>
          <p className="text-center text-lg sm:text-xl md:text-2xl text-black font-semibold mt-4">
            {AboutContent.mainHeading}
          </p>
          <p className="text-center text-base sm:text-lg md:text-xl text-gray-600 font-promixa mt-2 lg:mx-24 xl:mx-72">
            {AboutContent.subHeading}
          </p>
        </Box>
      </div>

      {/* Image Section */}
      <div className="relative w-full overflow-hidden hidden md:flex ">
        {/* Wave Background */}
        <Image
          src={BG || "/placeholder.svg"}
          alt="wave background"
          className="z-0 relative"
          style={{width: "100vw", height: "67vh", objectFit: "fill"}}
        />

        {/* AI Images (properly centered) */}
        <div className="absolute inset-0 z-10 flex justify-center items-center">
          <div className="flex flex-nowrap  justify-center items-center gap-8 max-w-6xl">
            {[ai1, ai2, ai3, ai4].map((img, index) => (
              <div
                key={index}
                className={`w-38 md:w-30 lg:w-44 xl:w-52 2xl:w-64 mx-8 transform ${index % 2 === 0 ? "-translate-y-12" : "translate-y-12"}`}
              >
                <Image
                  src={img || "/placeholder.svg"}
                  alt={`AI ${index + 1}`}
                  className="w-full h-auto object-contain rounded-lg shadow-lg"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
