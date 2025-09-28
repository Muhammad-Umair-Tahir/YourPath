import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Storybook } from '@/types';

interface StorybookModalProps {
  storybook: Storybook;
  isOpen: boolean;
  onClose: () => void;
}

const StorybookModal: React.FC<StorybookModalProps> = ({ storybook, isOpen, onClose }) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const currentPage = storybook.pages[currentPageIndex];

  const goToPrevious = () => {
    setCurrentPageIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setCurrentPageIndex((prev) => Math.min(storybook.pages.length - 1, prev + 1));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
    if (e.key === 'Escape') onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          onKeyDown={handleKeyDown}
          tabIndex={0}
          style={{ outline: 'none' }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black bg-opacity-80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative w-full h-full max-w-7xl max-h-screen p-4 md:p-8"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 text-white hover:text-gray-300 transition-colors duration-200 bg-black bg-opacity-50 rounded-full backdrop-blur-sm"
            >
              <X size={24} />
            </button>

            {/* Main Content Container */}
            <div className="flex flex-col lg:flex-row h-full gap-4 lg:gap-8">
              {/* Image Section */}
              <div className="flex-1 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPageIndex}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 50, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full h-full max-h-[70vh] lg:max-h-full"
                  >
                    <img
                      src={currentPage.image_signed_url}
                      alt={`Storybook page ${currentPage.page_number}`}
                      className="w-full h-full object-contain rounded-lg shadow-2xl"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Text Section */}
              <div className="flex-1 flex items-center justify-center lg:justify-start">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPageIndex}
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -50, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut", delay: 0.1 }}
                    className="w-full max-w-2xl"
                  >
                    <div className="bg-black bg-opacity-40 backdrop-blur-sm rounded-lg p-6 lg:p-8">
                      <div className="mb-4">
                        <span className="text-sm text-gray-300 font-medium">
                          Page {currentPage.page_number} of {storybook.total_pages}
                        </span>
                      </div>
                      <div className="text-white text-lg lg:text-xl leading-relaxed font-light">
                        {currentPage.text}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToPrevious}
                disabled={currentPageIndex === 0}
                className={`p-3 rounded-full backdrop-blur-sm transition-all duration-200 ${
                  currentPageIndex === 0
                    ? 'bg-gray-600 bg-opacity-50 text-gray-400 cursor-not-allowed'
                    : 'bg-black bg-opacity-50 text-white hover:bg-opacity-70 hover:text-gray-200'
                }`}
              >
                <ChevronLeft size={24} />
              </motion.button>

              {/* Page Indicator */}
              <div className="px-4 py-2 bg-black bg-opacity-50 backdrop-blur-sm rounded-full">
                <span className="text-white text-sm font-medium">
                  {currentPageIndex + 1} / {storybook.pages.length}
                </span>
              </div>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToNext}
                disabled={currentPageIndex === storybook.pages.length - 1}
                className={`p-3 rounded-full backdrop-blur-sm transition-all duration-200 ${
                  currentPageIndex === storybook.pages.length - 1
                    ? 'bg-gray-600 bg-opacity-50 text-gray-400 cursor-not-allowed'
                    : 'bg-black bg-opacity-50 text-white hover:bg-opacity-70 hover:text-gray-200'
                }`}
              >
                <ChevronRight size={24} />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StorybookModal;