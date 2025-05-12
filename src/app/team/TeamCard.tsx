import { motion } from "framer-motion";

interface TeamData {
  role: string;
  name: string;
  img: string;
  scale: number;
  linkedin: string;
}

const TeamCard: React.FC<TeamData> = ({ role, name, img, scale, linkedin }) => {
  return (
    <motion.div
      className="relative w-full md:w-80 h-96 rounded-xl overflow-hidden bg-white shadow-md"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{
        scale: 1.03,
        boxShadow: "0px 4px 20px #1D68FF",
        transition: { duration: 0.3, ease: "easeOut" },
      }}
    >
      <div className="relative w-full h-full cursor-pointer group">
        <img
          loading="lazy"
          src={img}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
          style={{ scale }}
        />

        {/* Gradient Overlay (send to back with lower z-index) */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/50 to-transparent z-0 pointer-events-none"></div>

        {/* Bottom Left Info Container */}
        <div className="absolute bottom-4 left-4 right-4 text-white z-10 overflow-visible">
          <div className="flex flex-col transition-transform duration-300 ease-in-out group-hover:-translate-y-4">
            <h3 className="text-xl font-semibold">{name}</h3>
            <div className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <p className="text-sm text-gray-300">{role}</p>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-300 underline mt-1 block hover:text-white"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TeamCard;
