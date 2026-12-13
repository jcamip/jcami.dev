import type { Metadata } from "next";
import Image from "next/image";
import BackToTopButton from "@/components/BackToTopButton";
import ContactForm from "@/components/ContactForm";
import CreativePool from "@/components/CreativePool";
import ScrollRevealText from "@/components/ScrollRevealText";
import { getPublicRoute } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";
import styles from "./connect.module.css";

export const metadata: Metadata = createPageMetadata(getPublicRoute("/connect"));

export default function ConnectPage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.imageCol}>
          <Image
            src="/images/hc.png"
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 520px, 100vw"
            className={styles.image}
          />
        </div>

        <div className={styles.formCol}>
          <div className={styles.formContent}>
            <ScrollRevealText
              as="h1"
              className={styles.headline}
              text="Bring me the idea you can’t stop thinking about. I’ll give it everything I’ve got."
            />

            <ContactForm />
          </div>
        </div>
      </section>

      <CreativePool />
      <BackToTopButton />
    </>
  );
}
