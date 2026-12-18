import { motion } from "framer-motion";

import { styles } from "../styles";
import { staggerContainer } from "../utils/motion";

const StarWrapper = (Component, idName) =>
  function HOC() {
    return (
      <motion.section
        variants={staggerContainer()}
        initial='hidden'
        whileInView='show'
        // Trigger on the section's top edge, not a share of its height: play
        // once it is 10% of the screen in. `amount: 0.1` needed 10% of the
        // SECTION visible, which a phone can't show when the section is more
        // than ten screens tall: Skills (~6,850px at 320) stayed invisible on
        // 320x640 and 360x640.
        viewport={{ once: true, amount: 'some', margin: '0px 0px -10% 0px' }}
        className={`${styles.padding} max-w-7xl mx-auto relative z-0`}
      >
        <span className='hash-span' id={idName}>
          &nbsp;
        </span>

        <Component />
      </motion.section>
    );
  };

export default StarWrapper;
