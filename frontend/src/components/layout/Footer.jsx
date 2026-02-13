import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-foreground text-card section-padding" data-testid="footer">
      <div className="container-kary">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <span className="font-accent text-4xl text-secondary">Kary</span>
            <p className="text-muted text-sm leading-relaxed">
              L'élégance de la couture traditionnelle algérienne, sublimée par le savoir-faire artisanal et la modernité.
            </p>
            <div className="flex gap-4">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 bg-card/10 rounded-full hover:bg-secondary transition-colors duration-300"
                data-testid="instagram-link"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 bg-card/10 rounded-full hover:bg-secondary transition-colors duration-300"
                data-testid="facebook-link"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-card">Navigation</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/catalogue" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-catalogue">
                  Catalogue
                </Link>
              </li>
              <li>
                <Link to="/retouche" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-retouche">
                  Service Retouche
                </Link>
              </li>
              <li>
                <Link to="/guide-tailles" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-guide">
                  Guide des Tailles
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-contact">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-card">Collections</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/catalogue?category=cat_traditionnel" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-traditionnel">
                  Traditionnel
                </Link>
              </li>
              <li>
                <Link to="/catalogue?category=cat_moderne" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-moderne">
                  Moderne
                </Link>
              </li>
              <li>
                <Link to="/catalogue?category=cat_surmesure" className="footer-link hover:text-secondary transition-colors duration-300" data-testid="footer-surmesure">
                  Sur Mesure
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-card">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-secondary mt-0.5 flex-shrink-0" />
                <span className="text-muted text-sm">
                  123 Rue Didouche Mourad, Alger Centre, Algérie
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary flex-shrink-0" />
                <a href="tel:+213555123456" className="text-muted text-sm hover:text-secondary transition-colors duration-300">
                  +213 555 123 456
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-secondary flex-shrink-0" />
                <a href="mailto:contact@kary.dz" className="text-muted text-sm hover:text-secondary transition-colors duration-300">
                  contact@kary.dz
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-card/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted text-sm">
              © {new Date().getFullYear()} KARY. Tous droits réservés.
            </p>
            <div className="flex gap-6 text-sm">
              <Link to="/mentions-legales" className="text-muted hover:text-secondary transition-colors duration-300">
                Mentions Légales
              </Link>
              <Link to="/politique-confidentialite" className="text-muted hover:text-secondary transition-colors duration-300">
                Politique de Confidentialité
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
