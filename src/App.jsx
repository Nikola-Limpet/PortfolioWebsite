import {
  FiArrowDown,
  FiGithub,
  FiLinkedin,
  FiSend,
  FiArrowUpRight,
  FiArrowUp,
  FiMail,
  FiPlus,
} from "react-icons/fi";
import Navigation from "./components/Navigation";
import NightScene from "./components/NightScene";
import Work from "./components/Work";
import Constellations from "./components/Constellations";
import FloatingCandles from "./components/FloatingCandles";
import DepthSprite from "./components/DepthSprite";
import ContactForm from "./components/ContactForm";
import CopyEmail from "./components/CopyEmail";
import { experiences, certs, socials } from "./data";

const awsArchitect = certs.find((cert) =>
  cert.name.startsWith("AWS Solutions"),
);

const icons = { GitHub: FiGithub, LinkedIn: FiLinkedin, Telegram: FiSend };

export default function App() {
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <NightScene>
            <Navigation />
            <div className="hero-copy section-wrap" id="content" tabIndex={-1}>
              <div className="intro">
                <p className="hello">Hello, I&rsquo;m</p>
                <h1 id="hero-title">
                  Nikola Limpet<span>.</span>
                </h1>
                <p className="role">
                  Full-stack Developer <span>&amp;</span> Founder
                </p>
                <p className="hero-description">
                  I build web apps and cloud systems that simplify everyday
                  work, from property management to education.
                </p>
                <div className="hero-actions">
                  <a className="button button-amber" href="#projects">
                    Explore my work <FiArrowDown aria-hidden="true" />
                  </a>
                  <a className="button button-outline" href="#contact">
                    <FiMail aria-hidden="true" /> Get in touch
                  </a>
                </div>
                <div className="hero-socials">
                  {socials.map(({ name, url }) => {
                    const Icon = icons[name];
                    return (
                      <a
                        key={name}
                        href={url}
                        aria-label={name}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Icon aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="hero-foot section-wrap">
              <span className="location">
                <i /> Based in Cambodia
              </span>
              <a className="scroll-link" href="#projects">
                <span /> Scroll to explore
              </a>
            </div>
          </NightScene>
        </section>
        <Work />
        <section className="about" id="about" aria-labelledby="about-title">
          <FloatingCandles />
          {/* A release witch carries a data lantern across the sky as the
              visitor scrolls from the work into the about section. */}
          <DepthSprite
            className="sprite-witch"
            name="witch-broom"
            width={640}
            height={385}
            depth={0.35}
            drift={0.85}
            tilt={-7}
            max={32}
            maxNarrow={14}
            float="glide"
          />
          <div className="section-wrap">
            <DepthSprite
              className="sprite-spellbook"
              name="spellbook"
              width={560}
              height={484}
              depth={0.28}
              tilt={5}
              max={48}
              maxNarrow={12}
            />
            <div className="about-body" data-reveal>
              <h2 id="about-title">
                Thoughtful design.
                <br />
                <span>Solid engineering.</span>
              </h2>
              <p>
                I founded JoulHub to help Cambodian landlords manage rentals,
                invoices, and payments in Khmer and English. I also co-founded
                CIMOC, where I worked with teachers to bring math competitions
                online for students across all 25 provinces.
              </p>
              <p className="about-identity">
                Nikola Limpet{" "}
                <span>Developer · Founder · Team lead · Based in Cambodia</span>
              </p>
              <a
                className="text-link"
                href="https://github.com/Nikola-Limpet"
                target="_blank"
                rel="noreferrer"
              >
                Explore my GitHub <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
            <Constellations credential={awsArchitect} />
            <DepthSprite
              className="sprite-lantern sprite-lantern-about"
              name="potion-lantern"
              width={220}
              height={344}
              depth={-0.25}
              tilt={-6}
              max={64}
              float={false}
            />
          </div>
        </section>
        <section
          className="experience section-wrap"
          id="experience"
          aria-labelledby="experience-title"
        >
          <div className="experience-layout">
            <div className="experience-heading" data-reveal>
              <h2 id="experience-title">
                Experience
                <br />
                <span>& credentials.</span>
              </h2>
              <DepthSprite
                className="sprite-cauldron"
                name="cauldron"
                width={400}
                height={611}
                depth={0.18}
                max={26}
                float="simmer"
              />
            </div>
            <div className="experience-list">
              {experiences.map((item) => (
                <details
                  key={item.company}
                  className="experience-item"
                  data-reveal="0.22"
                >
                  <summary>
                    <span className="experience-date">{item.date}</span>
                    <span>
                      <strong>{item.title}</strong>
                      <span className="experience-company">{item.company}</span>
                    </span>
                    <FiPlus aria-hidden="true" />
                  </summary>
                  <div className="experience-description">
                    {item.details.map((detail) => (
                      <p key={detail}>{detail}</p>
                    ))}
                  </div>
                </details>
              ))}
              <details
                className="credentials"
                id="certifications"
                data-reveal="0.22"
              >
                <summary>
                  <span>Certifications</span>
                  <span>
                    {certs.length} credentials <FiPlus aria-hidden="true" />
                  </span>
                </summary>
                <ul>
                  {certs.map((cert) => (
                    <li key={cert.name}>
                      <a href={cert.url} target="_blank" rel="noreferrer">
                        {cert.name}
                        <FiArrowUpRight aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        </section>
        <section
          className="contact"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="section-wrap">
            <div className="contact-heading" data-reveal>
              <h2 id="contact-title">
                Have something
                <br />
                <span>in mind?</span>
              </h2>
              <a
                className="contact-arrow"
                href="mailto:al9725755@gmail.com"
                aria-label="Email Nikola"
              >
                <FiArrowUpRight aria-hidden="true" />
              </a>
            </div>
            <div className="contact-grid">
              <div className="contact-intro">
                <p>
                  A project, a question, or an interesting idea. I'd love to
                  hear about it.
                </p>
                <a className="email-link" href="mailto:al9725755@gmail.com">
                  al9725755@gmail.com <FiArrowUpRight aria-hidden="true" />
                </a>
                <CopyEmail />
                <div className="socials">
                  {socials.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {social.name}
                      <FiArrowUpRight aria-hidden="true" />
                    </a>
                  ))}
                </div>
                <DepthSprite
                  className="sprite-crystal"
                  name="crystal-ball"
                  width={380}
                  height={509}
                  depth={0.15}
                  max={22}
                  float="glow"
                />
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer" data-reveal="0.48">
        <img
          className="footer-dawn"
          src="/world/lake.webp"
          width="1672"
          height="941"
          alt=""
          loading="lazy"
        />
        <div className="footer-inner section-wrap">
          <a
            className="footer-wordmark"
            href="#home"
            aria-label="Nikola, back to top"
          >
            nikola<span>.</span>
          </a>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Nikola Limpet</p>
            <span>Thoughtfully built, in Cambodia.</span>
            <a href="#home">
              Back to top <FiArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
