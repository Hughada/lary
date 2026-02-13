import React, { useState } from 'react';
import { Upload, X, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { retoucheApi, uploadApi } from '@/lib/api';
import { toast } from 'sonner';

export default function RetouchePage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    request_type: '',
    garment_type: '',
    description: ''
  });
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const requestTypes = [
    { value: 'retouche', label: 'Retouche' },
    { value: 'ajustement', label: 'Ajustement' },
    { value: 'sur_mesure', label: 'Création Sur Mesure' },
    { value: 'reparation', label: 'Réparation' }
  ];

  const garmentTypes = [
    { value: 'karakou', label: 'Karakou' },
    { value: 'caftan', label: 'Caftan' },
    { value: 'robe_traditionnelle', label: 'Robe Traditionnelle' },
    { value: 'robe_soiree', label: 'Robe de Soirée' },
    { value: 'tailleur', label: 'Tailleur' },
    { value: 'pantalon', label: 'Pantalon' },
    { value: 'veste', label: 'Veste' },
    { value: 'autre', label: 'Autre' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => uploadApi.upload(file));
      const results = await Promise.all(uploadPromises);
      const urls = results.map(r => r.file_url);
      setPhotos(prev => [...prev, ...urls]);
      toast.success('Photos téléchargées avec succès');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.email || 
        !formData.request_type || !formData.garment_type || !formData.description) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setSubmitting(true);
    try {
      await retoucheApi.create({
        ...formData,
        photos
      });
      setSubmitted(true);
      toast.success('Demande envoyée avec succès');
    } catch (error) {
      toast.error('Erreur lors de l\'envoi de la demande');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16" data-testid="retouche-success">
        <div className="text-center max-w-md space-y-6">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold">Demande Envoyée !</h2>
          <p className="text-muted-foreground">
            Votre demande a été transmise à notre équipe. Nous vous contacterons 
            dans les plus brefs délais pour vous proposer un devis personnalisé.
          </p>
          <Button 
            onClick={() => {
              setSubmitted(false);
              setFormData({
                name: '',
                phone: '',
                email: '',
                request_type: '',
                garment_type: '',
                description: ''
              });
              setPhotos([]);
            }}
            variant="outline"
          >
            Nouvelle Demande
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="retouche-page">
      {/* Header */}
      <div className="bg-primary text-white py-16">
        <div className="container-kary">
          <span className="font-accent text-3xl text-secondary">Service</span>
          <h1 className="text-4xl sm:text-5xl font-bold mt-2">Retouche & Sur Mesure</h1>
          <p className="text-white/80 mt-4 max-w-xl">
            Confiez-nous vos projets de retouche ou de création sur mesure. 
            Notre équipe d'artisans expérimentés est à votre service.
          </p>
        </div>
      </div>

      <div className="container-kary py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8" data-testid="retouche-form">
              {/* Contact Info */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm">
                    1
                  </span>
                  Vos Coordonnées
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet *</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Votre nom"
                      data-testid="input-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+213 555 123 456"
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="votre@email.com"
                      data-testid="input-email"
                    />
                  </div>
                </div>
              </div>

              {/* Request Details */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm">
                    2
                  </span>
                  Détails de la Demande
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type de demande *</Label>
                    <Select 
                      value={formData.request_type} 
                      onValueChange={(v) => handleSelectChange('request_type', v)}
                    >
                      <SelectTrigger data-testid="select-request-type" className="w-full">
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        {requestTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value} data-testid={`request-type-${type.value}`}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Type de vêtement *</Label>
                    <Select 
                      value={formData.garment_type} 
                      onValueChange={(v) => handleSelectChange('garment_type', v)}
                    >
                      <SelectTrigger data-testid="select-garment-type" className="w-full">
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        {garmentTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value} data-testid={`garment-type-${type.value}`}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="description">Description détaillée *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Décrivez votre demande en détail : type de travail souhaité, mesures, matériaux préférés..."
                      rows={5}
                      data-testid="input-description"
                    />
                  </div>
                </div>
              </div>

              {/* Photos */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm">
                    3
                  </span>
                  Photos (Optionnel)
                </h3>
                
                {/* Upload Area */}
                <div className="border-2 border-dashed border-muted rounded-md p-8 text-center">
                  <input
                    type="file"
                    id="photos"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <label 
                    htmlFor="photos" 
                    className="cursor-pointer space-y-4 block"
                    data-testid="upload-area"
                  >
                    <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {uploading ? 'Téléchargement en cours...' : 'Cliquez pour télécharger'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        PNG, JPG jusqu'à 10MB
                      </p>
                    </div>
                  </label>
                </div>

                {/* Uploaded Photos */}
                {photos.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative aspect-square rounded-md overflow-hidden bg-muted">
                        <img
                          src={`${process.env.REACT_APP_BACKEND_URL}${photo}`}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute top-1 right-1 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center"
                          data-testid={`remove-photo-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button 
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 py-6 px-12"
                data-testid="submit-button"
              >
                {submitting ? (
                  'Envoi en cours...'
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Envoyer la Demande
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-md border border-muted">
              <h3 className="font-semibold mb-4">Comment ça marche ?</h3>
              <ol className="space-y-4">
                <li className="flex gap-3">
                  <span className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                    1
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Remplissez le formulaire avec les détails de votre demande
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                    2
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Notre équipe étudie votre demande et prépare un devis
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                    3
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Nous vous contactons pour valider le devis
                  </p>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 bg-secondary text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                    4
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Votre création est réalisée par nos artisans
                  </p>
                </li>
              </ol>
            </div>

            <div className="bg-primary text-white p-6 rounded-md">
              <h3 className="font-semibold mb-4">Besoin d'aide ?</h3>
              <p className="text-sm text-white/80 mb-4">
                Contactez-nous directement par WhatsApp pour une réponse rapide.
              </p>
              <a
                href="https://wa.me/+213555123456"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-primary px-4 py-2 rounded-sm font-medium hover:bg-white/90 transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
