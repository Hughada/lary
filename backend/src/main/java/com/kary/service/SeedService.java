package com.kary.service;

import com.kary.model.*;
import com.kary.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeedService {

    private final CategoryRepository categoryRepository;
    private final SizeRepository sizeRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public Map<String, String> seedDatabase() {
        if (categoryRepository.count() > 0) {
            return Map.of("message", "Base de données déjà initialisée");
        }

        // Categories
        List<Category> categories = List.of(
                Category.builder()
                        .categoryId("cat_traditionnel")
                        .name("Traditionnel")
                        .slug("traditionnel")
                        .description("Tenues traditionnelles algériennes")
                        .build(),
                Category.builder()
                        .categoryId("cat_moderne")
                        .name("Moderne")
                        .slug("moderne")
                        .description("Créations modernes et contemporaines")
                        .build(),
                Category.builder()
                        .categoryId("cat_surmesure")
                        .name("Sur Mesure")
                        .slug("sur-mesure")
                        .description("Créations personnalisées")
                        .build()
        );
        categoryRepository.saveAll(categories);

        // Sizes
        List<Size> sizes = List.of(
                createSize("size_xs", "XS", Map.of("tour_poitrine", 82.0, "tour_taille", 64.0, "tour_hanches", 88.0)),
                createSize("size_s", "S", Map.of("tour_poitrine", 86.0, "tour_taille", 68.0, "tour_hanches", 92.0)),
                createSize("size_m", "M", Map.of("tour_poitrine", 90.0, "tour_taille", 72.0, "tour_hanches", 96.0)),
                createSize("size_l", "L", Map.of("tour_poitrine", 96.0, "tour_taille", 78.0, "tour_hanches", 102.0)),
                createSize("size_xl", "XL", Map.of("tour_poitrine", 102.0, "tour_taille", 84.0, "tour_hanches", 108.0)),
                createSize("size_36", "36", Map.of("tour_poitrine", 84.0, "tour_taille", 66.0, "tour_hanches", 90.0)),
                createSize("size_38", "38", Map.of("tour_poitrine", 88.0, "tour_taille", 70.0, "tour_hanches", 94.0)),
                createSize("size_40", "40", Map.of("tour_poitrine", 92.0, "tour_taille", 74.0, "tour_hanches", 98.0)),
                createSize("size_42", "42", Map.of("tour_poitrine", 96.0, "tour_taille", 78.0, "tour_hanches", 102.0)),
                createSize("size_44", "44", Map.of("tour_poitrine", 100.0, "tour_taille", 82.0, "tour_hanches", 106.0))
        );
        sizeRepository.saveAll(sizes);

        // Products
        List<Product> products = List.of(
                Product.builder()
                        .productId("prod_karakou001")
                        .name("Karakou Algérois Royal")
                        .description("Karakou traditionnel algérois brodé à la main avec fils d'or. Velours de haute qualité, motifs floraux authentiques. Parfait pour les cérémonies et mariages.")
                        .categoryId("cat_traditionnel")
                        .price(85000.0)
                        .images(List.of("https://images.unsplash.com/photo-1642065379801-390b881d0b4c"))
                        .colors(List.of("bordeaux", "dore", "noir"))
                        .sizesAvailable(List.of("size_s", "size_m", "size_l", "size_xl"))
                        .stock(5)
                        .featured(true)
                        .build(),
                Product.builder()
                        .productId("prod_caftan001")
                        .name("Caftan Doré Élégance")
                        .description("Caftan somptueux en satin duchesse, broderies dorées raffinées, coupe fluide et élégante. Une pièce majestueuse pour vos événements.")
                        .categoryId("cat_traditionnel")
                        .price(120000.0)
                        .images(List.of("https://images.unsplash.com/photo-1721807644923-df3186074d89"))
                        .colors(List.of("dore", "blanc", "beige"))
                        .sizesAvailable(List.of("size_38", "size_40", "size_42", "size_44"))
                        .stock(3)
                        .featured(true)
                        .build(),
                Product.builder()
                        .productId("prod_robe001")
                        .name("Robe de Soirée Bordeaux")
                        .description("Robe de soirée moderne en crêpe satiné bordeaux, détails dorés subtils, coupe sirène épurée.")
                        .categoryId("cat_moderne")
                        .price(45000.0)
                        .images(List.of("https://images.unsplash.com/photo-1595777457583-95e059d581b8"))
                        .colors(List.of("bordeaux", "noir", "bleu_marine"))
                        .sizesAvailable(List.of("size_s", "size_m", "size_l"))
                        .stock(8)
                        .featured(true)
                        .build(),
                Product.builder()
                        .productId("prod_ensemble001")
                        .name("Ensemble Tailleur Chic")
                        .description("Ensemble tailleur moderne beige doré, veste structurée et pantalon fluide. Parfait pour les occasions professionnelles et élégantes.")
                        .categoryId("cat_moderne")
                        .price(38000.0)
                        .images(List.of("https://images.unsplash.com/photo-1594938298603-c8148c4dae35"))
                        .colors(List.of("beige", "noir", "blanc"))
                        .sizesAvailable(List.of("size_36", "size_38", "size_40", "size_42"))
                        .stock(6)
                        .build(),
                Product.builder()
                        .productId("prod_custom001")
                        .name("Création Sur Mesure Exclusive")
                        .description("Service de création sur mesure. Travail personnalisé selon vos envies et mensurations. Consultez-nous pour un devis.")
                        .categoryId("cat_surmesure")
                        .price(0.0)
                        .images(List.of("https://images.unsplash.com/photo-1720031995283-050b2e821488"))
                        .stock(99)
                        .status("sur_commande")
                        .isCustom(true)
                        .featured(true)
                        .build()
        );
        productRepository.saveAll(products);

        // Admin user
        User adminUser = User.builder()
                .userId("user_admin001")
                .email("admin@kary.dz")
                .name("Admin KARY")
                .role("admin")
                .build();
        userRepository.save(adminUser);

        log.info("Database seeded successfully");
        return Map.of("message", "Base de données initialisée avec succès");
    }

    private Size createSize(String sizeId, String name, Map<String, Double> measurements) {
        return Size.builder()
                .sizeId(sizeId)
                .name(name)
                .measurements(measurements)
                .build();
    }
}
