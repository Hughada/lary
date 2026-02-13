import React, { useState, useEffect } from 'react';
import { Ruler, Info } from 'lucide-react';
import { sizesApi } from '../lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function GuideTaillesPage() {
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSizes = async () => {
      try {
        const data = await sizesApi.getAll();
        setSizes(data);
      } catch (error) {
        console.error('Error fetching sizes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSizes();
  }, []);

  const letterSizes = sizes.filter(s => ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(s.name));
  const numberSizes = sizes.filter(s => !['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(s.name));

  return (
    <div className="min-h-screen" data-testid="guide-tailles-page">
      {/* Header */}
      <div className="bg-primary text-white py-16">
        <div className="container-kary">
          <span className="font-accent text-3xl text-secondary">Aide</span>
          <h1 className="text-4xl sm:text-5xl font-bold mt-2">Guide des Tailles</h1>
          <p className="text-white/80 mt-4 max-w-xl">
            Trouvez votre taille idéale grâce à notre guide détaillé. 
            En cas de doute, n'hésitez pas à nous contacter.
          </p>
        </div>
      </div>

      <div className="container-kary py-12">
        {/* How to Measure */}
        <div className="bg-card border border-muted rounded-md p-8 mb-12">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <Ruler className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">Comment prendre vos mesures</h2>
              <p className="text-muted-foreground">
                Pour des mesures précises, utilisez un mètre ruban souple et mesurez directement sur le corps, 
                sans tirer sur le ruban.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h4 className="font-medium">Tour de Poitrine</h4>
              <p className="text-sm text-muted-foreground">
                Mesurez horizontalement à l'endroit le plus fort de la poitrine, en passant sous les bras.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Tour de Taille</h4>
              <p className="text-sm text-muted-foreground">
                Mesurez à l'endroit le plus creux de votre taille, généralement au niveau du nombril.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Tour de Hanches</h4>
              <p className="text-sm text-muted-foreground">
                Mesurez à l'endroit le plus large de vos hanches, environ 20 cm sous la taille.
              </p>
            </div>
          </div>
        </div>

        {/* Size Tables */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner" />
          </div>
        ) : (
          <Tabs defaultValue="letters" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="letters" data-testid="tab-letters">
                Tailles Lettres (XS-XL)
              </TabsTrigger>
              <TabsTrigger value="numbers" data-testid="tab-numbers">
                Tailles Numériques (36-44)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="letters">
              <div className="bg-card border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Taille</TableHead>
                      <TableHead className="font-semibold">Tour de Poitrine (cm)</TableHead>
                      <TableHead className="font-semibold">Tour de Taille (cm)</TableHead>
                      <TableHead className="font-semibold">Tour de Hanches (cm)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {letterSizes.map((size) => (
                      <TableRow key={size.size_id} data-testid={`size-row-${size.name}`}>
                        <TableCell className="font-medium">{size.name}</TableCell>
                        <TableCell>{size.measurements?.tour_poitrine || '-'}</TableCell>
                        <TableCell>{size.measurements?.tour_taille || '-'}</TableCell>
                        <TableCell>{size.measurements?.tour_hanches || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="numbers">
              <div className="bg-card border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Taille</TableHead>
                      <TableHead className="font-semibold">Tour de Poitrine (cm)</TableHead>
                      <TableHead className="font-semibold">Tour de Taille (cm)</TableHead>
                      <TableHead className="font-semibold">Tour de Hanches (cm)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {numberSizes.map((size) => (
                      <TableRow key={size.size_id} data-testid={`size-row-${size.name}`}>
                        <TableCell className="font-medium">{size.name}</TableCell>
                        <TableCell>{size.measurements?.tour_poitrine || '-'}</TableCell>
                        <TableCell>{size.measurements?.tour_taille || '-'}</TableCell>
                        <TableCell>{size.measurements?.tour_hanches || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Tips */}
        <div className="mt-12 p-6 bg-secondary/10 border border-secondary/30 rounded-md">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-secondary mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <h4 className="font-medium">Conseils</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Si vous êtes entre deux tailles, optez pour la taille supérieure.</li>
                <li>• Pour les créations traditionnelles (karakou, caftan), prévoyez une marge pour le confort.</li>
                <li>• En cas de doute, notre service sur mesure peut s'adapter à vos mensurations exactes.</li>
                <li>• N'hésitez pas à nous contacter via WhatsApp pour des conseils personnalisés.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
