'use client'

import { useRef } from "react";
import styles from '@/app/home.module.css';
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";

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
            <div className={styles.heroCards}>
                {/* <motion.a
                    className={styles.heroCard}
                    href="#panduan"
                    initial={reduce ? false : { x: '-60%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={reduce ? undefined : { y: -6 }}
                >
                    <span className={styles.heroCardIcon} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                    </span>
                    <p>Panduan &amp; Tata Cara</p>
                    <small>Langkah dan persyaratan layanan</small>
                    <span className={styles.heroCardArrow} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14" />
                            <path d="m13 6 6 6-6 6" />
                        </svg>
                    </span>
                </motion.a> */}
                <motion.a
                    className={styles.heroCard}
                    href="/myko/antrian"
                    initial={reduce ? false : { x: '60%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={reduce ? undefined : { y: -6 }}
                >
                    <span className={styles.heroCardIcon} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="16" rx="3" />
                            <path d="M8 2v4M16 2v4M3 10h18" />
                        </svg>
                    </span>
                    <p>Ambil Nomer Antrian</p>
                    <small>Pesan nomor sebelum datang</small>
                    <span className={styles.heroCardArrow} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14" />
                            <path d="m13 6 6 6-6 6" />
                        </svg>
                    </span>
                </motion.a>
            </div>
            <span className={styles.heroCaption}>
                Intan Gandini. Sihmponi. Simpati. REOG. Ponorogo Hebat.
            </span>
        </section>
    )
}

export default PageMyko;