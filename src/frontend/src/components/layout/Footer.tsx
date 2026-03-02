import { Separator } from "@/components/ui/separator";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si";

interface FooterProps {
  onPageChange: (page: string, params?: Record<string, string>) => void;
}

export default function Footer({ onPageChange }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Main footer content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="brand-gradient rounded-lg w-9 h-9 flex items-center justify-center text-white font-display font-black text-lg">
                S
              </div>
              <span className="font-display font-bold text-xl text-secondary-foreground">
                Style<span className="text-accent">Mart</span>
              </span>
            </div>
            <p className="text-sm text-secondary-foreground/70 font-body leading-relaxed">
              India's favourite destination for trendy fashion. Shop the latest
              styles at unbeatable prices.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="text-secondary-foreground/60 hover:text-accent transition-colors"
              >
                <SiFacebook className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-secondary-foreground/60 hover:text-accent transition-colors"
              >
                <SiInstagram className="w-5 h-5" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="text-secondary-foreground/60 hover:text-accent transition-colors"
              >
                <SiX className="w-5 h-5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="text-secondary-foreground/60 hover:text-accent transition-colors"
              >
                <SiYoutube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-secondary-foreground/50">
              Shop
            </h4>
            <ul className="space-y-2">
              {["Men", "Women", "Kids", "Accessories"].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => onPageChange("products", { category: cat })}
                    className="text-sm font-body text-secondary-foreground/70 hover:text-accent transition-colors text-left"
                    type="button"
                  >
                    {cat}'s Collection
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => onPageChange("products")}
                  className="text-sm font-body text-secondary-foreground/70 hover:text-accent transition-colors text-left"
                  type="button"
                >
                  All Products
                </button>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-secondary-foreground/50">
              Help
            </h4>
            <ul className="space-y-2">
              {[
                "Track Your Order",
                "Returns & Exchanges",
                "Size Guide",
                "FAQ",
                "Contact Us",
              ].map((item) => (
                <li key={item}>
                  <span className="text-sm font-body text-secondary-foreground/70 cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-display font-semibold text-sm uppercase tracking-wider text-secondary-foreground/50">
              Contact
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm font-body text-secondary-foreground/70">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent" />
                1800-208-9898 (Toll Free)
              </li>
              <li className="flex items-start gap-2 text-sm font-body text-secondary-foreground/70">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent" />
                support@stylemart.in
              </li>
              <li className="flex items-start gap-2 text-sm font-body text-secondary-foreground/70">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-accent" />
                Mumbai, Maharashtra, India
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <Separator className="bg-white/10" />
      <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-secondary-foreground/50">
        <span>© {currentYear} StyleMart. All rights reserved.</span>
        <span>
          Built with ❤️ using{" "}
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            caffeine.ai
          </a>
        </span>
      </div>
    </footer>
  );
}
