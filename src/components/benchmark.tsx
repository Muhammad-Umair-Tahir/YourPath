import { benchmarkContent } from '@/data/constants';
import React from 'react';

export default function Benchmark() {
  return (
    <section id="benchmark" className="pt-16 pb-28 bg-white mt-10">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-blue-600 text-xs sm:text-sm font-semibold tracking-wide uppercase mb-2">
          {/* {benchmarkContent.featureTitle} */}
        </h2>
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4">
          {benchmarkContent.mainHeading}
        </h1>
        <p className="text-muted-foreground mb-10 text-base sm:text-lg md:text-xl">
          {benchmarkContent.subHeading}
        </p>

        {/* Scrollable Table */}
        <div className="bg-[#007BFF] p-4 sm:p-6 rounded-3xl overflow-scroll scroll-container">
          <div className="min-w-max">
            {/* Table Header */}
            <div
              className="grid grid-cols-6 text-base sm:text-lg md:text-xl font-semibold text-white rounded-2xl"
              style={{
                background: "linear-gradient(180deg, #1D68FF, #113E99)",
                fontWeight: "700",
              }}
            >
              <div className="py-4 sm:py-6 border-r border-blue-400">AI Agent</div>
              <div className="py-4 sm:py-6 border-r border-blue-400">Pricing</div>
              <div className="py-4 sm:py-6 border-r border-blue-400">Speed</div>
              <div className="py-4 sm:py-6 border-r border-blue-400">Accuracy</div>
              <div className="py-4 sm:py-6 border-r border-blue-400">Support</div>
              <div className="py-4 sm:py-6">Best For</div>
            </div>

            {/* Table Rows as Cards */}
            <div className="mt-4 space-y-4">
              {benchmarkContent.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-6 text-sm sm:text-base text-gray-800 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition min-w-full"
                >
                  <div className="py-4 px-2 text-center border-r border-gray-200">{item.agent}</div>
                  <div className="py-4 px-2 text-center border-r border-gray-200">{item.pricing}</div>
                  <div className="py-4 px-2 text-center border-r border-gray-200">{item.speed}</div>
                  <div className="py-4 px-2 text-center border-r border-gray-200">{item.accuracy}</div>
                  <div className="py-4 px-2 text-center border-r border-gray-200">{item.support}</div>
                  <div className="py-4 px-2 text-center">{item.bestFor}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
