"use client";

import { motion } from "framer-motion";

// NASA Blue Marble — public domain (PD-USGov-NASA), MODIS/Terra satellite imagery
const EARTH_TEXTURE_URL =
  "https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57752/land_shallow_topo_2048.jpg";

export function Earth() {
  return (
    <div
      className="absolute bottom-[-16rem] left-1/2 z-[1] h-[30rem] w-[30rem] -translate-x-1/2 sm:bottom-[-22rem] sm:h-[42rem] sm:w-[42rem] lg:bottom-[-23rem] lg:h-[44rem] lg:w-[44rem]"
    >
      {/* Atmosphere glow */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, transparent 42%, rgba(60,140,255,0.15) 48%, rgba(30,100,220,0.08) 55%, transparent 65%)",
          transform: "scale(1.15)",
        }}
      />

      {/* Earth body — rotating, real NASA texture */}
      <motion.div
        className="absolute inset-[5%] rounded-full overflow-hidden"
        animate={{ backgroundPositionX: ["0%", "-200%"] }}
        transition={{
          duration: 80,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{
          backgroundImage: `url(${EARTH_TEXTURE_URL})`,
          backgroundSize: "200% 100%", // doubled width so the pan loops seamlessly
          backgroundRepeat: "repeat-x",
          boxShadow: `
            0 0 40px rgba(30,100,255,0.4),
            0 0 80px rgba(20,80,200,0.2),
            0 0 150px rgba(10,50,150,0.1),
            inset -40px -25px 90px rgba(0,0,0,0.75)
          `,
        }}
      >
        {/* Day/night terminator, kept on top of the real texture */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(110deg, transparent 0%, transparent 45%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.8) 100%)",
          }}
        />
      </motion.div>
    </div>
  );
}
