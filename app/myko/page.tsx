'use client'

import { useRef } from "react";
import styles from '@/app/home.module.css';
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import AuthEntry from "./_components/auth-entry";

const PageMyko = () => {

    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start start', 'end start'],
    });
    const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
    const scale = useTransform(scrollYProgress, [0, 1], [1, 1.055]);

    return (
        <section
            id="beranda"
            ref={ref}
            className={`${styles.hero} ${styles.heroDark}`}
            aria-labelledby="hero-heading"
        >
            <div className={styles.heroBackdrop}>
                <motion.div className={styles.heroLandscape} style={reduce ? undefined : { y, scale }}>
                    <Image
                        src="/images/mpp-service-hall.webp"
                        alt=""
                        fill
                        priority
                        unoptimized
                        className={styles.landscapeImage}
                    />
                </motion.div>
                <div className={styles.heroShade} />
            </div>
            <div className={styles.heroContent}>
                <span className={styles.heroEyebrow}>
                    PONOROGO HEBAT
                </span>
                <h1 id="hero-heading">
                    Mall Pelayanan Publik. <br /> Ponorogo.
                </h1>
                <p>
                    Satu tempat untuk pengambilan antrian layanan.
                    <br />
                    Siapkan dokumen dari rumah, datang dengan tenang.
                </p>
            </div>
            <AuthEntry />
            <span className={styles.heroCaption}>
                Intan Gandini. Sihmponi. Simpati. REOG. Ponorogo Hebat.
            </span>
        </section>
    )
}

export default PageMyko;