"use client";

import { useEffect, useState } from "react";
import Button from "./Button/button";
import { motion, AnimatePresence } from "framer-motion";
import { slider } from "@/data/constants";

const Carousel = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const currentSlide = slider[currentSlideIndex];

  useEffect(() => {
    let autoplayInterval: NodeJS.Timeout | null = null;
    if (!isHovered) {
      autoplayInterval = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % slider.length);
      }, 5000);
    }
    return () => {
      if (autoplayInterval) clearInterval(autoplayInterval);
    };
  }, [isHovered]);

  return (
    <section
      className="relative min-h-[90vh] w-full flex items-center justify-center overflow-hidden bg-[#fcfdfe]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* --- LAYER 1: AMBIENT ENVIRONMENT --- */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] bg-[#7aa2d6] rounded-full blur-[120px]"
        />
        <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-indigo-50 rounded-full blur-[100px] opacity-60" />
        <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(#7aa2d6_1.5px,transparent_1.5px),linear-gradient(90deg,#7aa2d6_1.5px,transparent_1.5px)] [background-size:40px_40px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          {/* --- LEFT SECTION: CONTENT --- */}
          <div className="w-full lg:w-1/2 space-y-10">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#7aa2d6]/10 shadow-sm"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#7aa2d6] animate-pulse" />
                <span className="text-[#7aa2d6] text-[10px] font-black uppercase tracking-[0.2em]">
                  Next-Gen Education
                </span>
              </motion.div>

              <h1 className="text-6xl md:text-7xl font-black text-[#1e293b] leading-[0.9] tracking-tighter">
                Evolve your <br />
                <div className="relative inline-block h-[1.1em] overflow-hidden align-bottom">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentSlideIndex}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      className="block text-transparent bg-clip-text bg-gradient-to-r from-[#7aa2d6] to-[#7aa2d6]"
                    >
                      {currentSlide.key}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </h1>

              <p className="max-w-md text-xl text-slate-400 font-medium leading-relaxed">
                Experience a curriculum that breathes. Minimalist design meets{" "}
                <span className="text-[#7aa2d6]">maximalist impact</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-8">
              {/* Button now uses the Periwinkle theme blue color */}
              <Button 
                title={currentSlide.buttonText} 
                place={"Carousel"} 
                className="bg-[#7aa2d6] hover:bg-[#6a92c6] text-white transition-all shadow-lg shadow-blue-200"
              />
              <button className="group flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[#7aa2d6] transition-all">
                The Science
                <div className="w-6 h-[1.5px] bg-slate-200 group-hover:bg-[#7aa2d6] group-hover:w-10 transition-all" />
              </button>
            </div>
          </div>

          {/* --- RIGHT SECTION: THE FLOATING STAGE --- */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end perspective-[1500px]">
            <motion.div
              animate={{ rotateY: [-5, 5, -5], rotateX: [2, -2, 2] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full max-w-[450px] aspect-[4/5]"
            >
              <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl rounded-[4rem] border border-white/80 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.06)] overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-40 h-40 bg-[#7aa2d6]/10 rounded-full blur-2xl" />
                <div className="absolute bottom-[-5%] right-[-5%] w-32 h-32 bg-indigo-50 rounded-full blur-2xl" />

                <div className="relative h-full flex flex-col p-10 justify-between">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="w-8 h-1 bg-[#7aa2d6] rounded-full" />
                      <h3 className="text-3xl font-black text-[#1e293b]">Analytics</h3>
                    </div>
                    <div className="px-3 py-1 rounded-lg bg-[#7aa2d6]/10 text-[#7aa2d6] text-[10px] font-bold">
                      LIVE
                    </div>
                  </div>

                  <div className="space-y-6">
                    {slider.map((item, idx) => (
                      <div key={idx} className="space-y-2 opacity-60">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span>{item.key}</span>
                          <span>{Math.floor(Math.random() * 40 + 60)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: currentSlideIndex === idx ? "85%" : "30%",
                            }}
                            className={`h-full rounded-full transition-all duration-700 ${
                              currentSlideIndex === idx
                                ? "bg-[#7aa2d6]"
                                : "bg-slate-200"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="p-5 rounded-3xl bg-[#7aa2d6] text-white shadow-xl shadow-[#7aa2d6]/20 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl" />
                    <p className="text-[10px] uppercase font-bold tracking-widest opacity-60 mb-1">
                      Weekly Goal
                    </p>
                    <p className="text-xl font-bold">Logic Synthesis</p>
                  </motion.div>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, 20, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute -top-6 -left-6 w-12 h-12 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white flex items-center justify-center text-xl"
              >
                ✨
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Carousel;