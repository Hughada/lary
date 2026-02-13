import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { contactApi } from '../lib/api';
import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setSubmitting(true);
    try {
      await contactApi.create(formData);
      setSubmitted(true);
      toast.success('Message envoyé avec succès');
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16" data-testid="contact-success">
        <div className="text-center max-w-md space-y-6">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold">Message Envoyé !</h2>
          <p className="text-muted-foreground">
            Merci pour votre message. Notre équipe vous répondra dans les plus brefs délais.
          </p>
          <Button 
            onClick={() => {
              setSubmitted(false);
              setFormData({ name: '', email: '', subject: '', message: '' });
            }}
            variant="outline"
          >
            Envoyer un autre message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="contact-page">
      {/* Header */}
      <div className="bg-primary text-white py-16">
        <div className="container-kary">
          <span className="font-accent text-3xl text-secondary">Contactez-nous</span>
          <h1 className="text-4xl sm:text-5xl font-bold mt-2">Restons en Contact</h1>
          <p className="text-white/80 mt-4 max-w-xl">
            Une question ? Un projet ? Notre équipe est à votre écoute pour 
            vous accompagner dans vos projets de couture.
          </p>
        </div>
      </div>

      <div className="container-kary py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-card border border-muted rounded-md p-6 space-y-6">
              <h3 className="font-semibold text-lg">Informations de Contact</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Adresse</p>
                    <p className="text-sm text-muted-foreground">
                      123 Rue Didouche Mourad<br />
                      Alger Centre, 16000<br />
                      Algérie
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Téléphone</p>
                    <a 
                      href="tel:+213555123456" 
                      className="text-sm text-muted-foreground hover:text-secondary transition-colors"
                    >
                      +213 555 123 456
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Email</p>
                    <a 
                      href="mailto:contact@kary.dz" 
                      className="text-sm text-muted-foreground hover:text-secondary transition-colors"
                    >
                      contact@kary.dz
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Horaires</p>
                    <p className="text-sm text-muted-foreground">
                      Samedi - Jeudi: 9h - 18h<br />
                      Vendredi: Fermé
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div className="bg-green-50 border border-green-200 rounded-md p-6">
              <h4 className="font-medium mb-2">Réponse Rapide ?</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Contactez-nous directement sur WhatsApp pour une réponse immédiate.
              </p>
              <a
                href="https://wa.me/+213555123456"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-sm font-medium hover:bg-green-600 transition-colors"
                data-testid="whatsapp-contact-button"
              >
                Ouvrir WhatsApp
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="contact-form">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Votre nom"
                    data-testid="input-contact-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="votre@email.com"
                    data-testid="input-contact-email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Sujet</Label>
                <Input
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="Sujet de votre message"
                  data-testid="input-contact-subject"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Votre message..."
                  rows={6}
                  data-testid="input-contact-message"
                />
              </div>

              <Button 
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary/90 py-6 px-8"
                data-testid="submit-contact-button"
              >
                {submitting ? (
                  'Envoi en cours...'
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Envoyer le Message
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Map */}
        <div className="mt-12">
          <h3 className="font-semibold text-lg mb-4">Notre Localisation</h3>
          <div className="aspect-[16/9] md:aspect-[21/9] bg-muted rounded-md overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3197.8377896091884!2d3.0508896!3d36.7636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb26977ea659f%3A0x4e1e0e3e0e3e0e3e!2sRue%20Didouche%20Mourad%2C%20Alger%2C%20Algeria!5e0!3m2!1sen!2s!4v1600000000000!5m2!1sen!2s"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="KARY Location"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
