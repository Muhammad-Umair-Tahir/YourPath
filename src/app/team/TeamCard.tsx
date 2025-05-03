import { motion } from 'framer-motion';

interface TeamData {
    role: string;
    name: string;
    img: string;
    scale: number;
}

const TeamCard: React.FC<TeamData> = ({ role, name, img, scale }) => {
    return (
        <>
            <div className="relative group md:w-80 w-full md:h-80 h-96 rounded-2xl overflow-hidden bg-transparent">
                <div className="absolute inset-0 bg-gradient-to-t h-1/2 group-hover:h-2/3 transition-all duration-500 from-[#2680E6] via-[#0B3769] to-[#090909] self-end opacity-75"></div>
                <motion.img
                    loading="lazy"
                    src={img}
                    alt="Profile"
                    style={{
                        scale: scale,
                    }}
                    className="w-full h-full object-cover relative object-center z-10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.8,
                        delay: 0.2,
                        ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                />
                <div
                    style={{
                        boxShadow: 'inset 0px -65px 25px 0px rgba(0,0,0,0.5)',
                    }}
                    className='w-full h-full absolute bottom-0 z-50 '>

                </div>
                <div
                    className="absolute bottom-4 left-4 z-50"
                    style={{
                        textShadow: '0px 2px 10px rgba(0, 0, 0, 1)',
                    }}
                >
                    <h3 className="text-white text-xl drop-shadow-2xl font-medium">{name}</h3>
                    <p className="text-white font-light text-md">{role}</p>
                </div>
            </div>
        </>
    );
};

export default TeamCard;
