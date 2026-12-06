import { videoConfig } from "../config/videoConfig.js";
import { useReveal } from "../hooks/useReveal.js";

const year = new Date().getFullYear();

export default function Footer() {
  const ref = useReveal();
  const socials = videoConfig.socials ?? [];

  return (
    <footer className="footer reveal" ref={ref}>
      <div className="frame footer-inner">
        <div className="footer-brand">
          <p className="brand">{videoConfig.brand}</p>
          <p className="legal">
            © {year} {videoConfig.brand}
          </p>
        </div>
        {socials.length > 0 ? (
          <nav className="social" aria-label="Social">
            {socials.map((item) => (
              <a key={item.href} href={item.href} target="_blank" rel="noreferrer">
                {item.label}
              </a>
            ))}
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
