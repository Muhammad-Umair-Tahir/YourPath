import {motion} from "framer-motion";
import {teamData} from "@/data/teamdata";
import {useEffect, useMemo} from "react";
import {Box} from "@mui/material";
import TeamCard from "@/app/team/TeamCard";

// Define animation variants for the container and individual cards
const containerVariants = {
  hidden: {opacity: 0},
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3, // Adjust stagger to reduce initial load impact
    },
  },
};

const cardVariants = {
  hidden: {opacity: 0, y: 20}, // Start slightly below with 0 opacity
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4, // Reduce duration for smoother transitions
    },
  },
};

const Team = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Memoize teamData to prevent unnecessary re-renders
  const memoizedTeamData = useMemo(() => teamData, []);

  return (
    <div className="md:p-10 p-5 mt-10  flex flex-col gap-1">
      {/* Title and Subtitle */}
      <Box>
        <Box sx={styles.Title} className="font-promixa">
          {teamData.title}
        </Box>

        <Box sx={styles.mainHeading}>{teamData.mainHeading}</Box>

        <Box sx={styles.subTitle} className="font-promixa">
          {teamData.subTitle}
        </Box>
      </Box>
      {/* Grid container with motion.div */}
      <motion.div
        className="z-0 grid xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 grid-cols-1 md:gap-y-20 xl:gap-x-16 lg:gap-x-16 md:gap-x-10 gap-y-12 md:mt-20 mt-10 place-items-center"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {memoizedTeamData.team.map((team, index) => (
          <motion.div key={index} variants={cardVariants}>
            <TeamCard {...team} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Team;
const styles = {
  container: {
    marginTop: 0,
    marginBottom: "25px",
    px: "2px",
  },
  Title: {
    color: "#000000",
    fontWeight: 400,
    fontSize: "14px",
    letterSpacing: "4px",
    textTransform: "uppercase",
    lineHeight: "20px",
    fontFamily: "var(--font-promixa)",
    textAlign: "center",  // ← changed from 'left' to 'center'
  },
  mainHeading: {
    fontSize: "48px",
    fontWeight: 600,
    color: "#000000",
    letterSpacing: "-1px",
    lineHeight: "58px",
    mt: 3,
    textAlign: "center",  // ← changed from 'left' to 'center'
  },
  subTitle: {
    fontSize: "20px",
    fontWeight: 300,
    color: "gray",
    textAlign: "center",  // ← changed from 'left' to 'center'
    fontFamily: "var(--font-promixa)",
    mt: 2,
  },
  memberName: {
    fontSize: "22px",
    fontWeight: 600,
    color: "#fff",
  },
  memberRole: {
    fontSize: "18px",
    color: "#ccc",
    mt: 1,
  },
};
