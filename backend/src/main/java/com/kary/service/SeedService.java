package com.kary.service;

import com.kary.entity.*;
import com.kary.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeedService {

    private final CategoryRepository categoryRepository;
    private final SizeRepository sizeRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public void seedDatabase() {
        log.info("Starting database seeding...");
        
        // Seed categories
        if (categoryRepository.count() == 0) {
            seedCategories();
        }

        // Seed sizes
        if (sizeRepository.count() == 0) {
            seedSizes();
        }

        // Seed products with mock images
        if (productRepository.count() == 0) {
            seedProducts();
        }

        // Create admin user
        if (userRepository.findByEmail("admin@kary.dz").isEmpty()) {
            createAdminUser();
        }

        log.info("Database seeding completed!");
    }

    private void seedCategories() {
        List<Category> categories = List.of(
            Category.builder()
                .categoryId("cat_traditionnel")
                .name("Traditionnel")
                .description("Tenues traditionnelles algériennes: karakou, caftan, robes kabyles")
                .image("https://images.unsplash.com/photo-1594575677742-ce51c7a1d3d5?w=400&q=80")
                .displayOrder(1)
                .build(),
            Category.builder()
                .categoryId("cat_moderne")
                .name("Moderne")
                .description("Créations modernes et contemporaines")
                .image("https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&q=80")
                .displayOrder(2)
                .build(),
            Category.builder()
                .categoryId("cat_sur_mesure")
                .name("Sur Mesure")
                .description("Créations personnalisées selon vos mesures et envies")
                .image("https://images.unsplash.com/photo-1558171813-4c088753af8f?w=400&q=80")
                .displayOrder(3)
                .build()
        );
        categoryRepository.saveAll(categories);
        log.info("Categories seeded: {}", categories.size());
    }

    private void seedSizes() {
        List<Size> sizes = List.of(
            Size.builder().sizeId("size_xs").name("XS").description("Tour de poitrine: 80-84cm").displayOrder(1).build(),
            Size.builder().sizeId("size_s").name("S").description("Tour de poitrine: 84-88cm").displayOrder(2).build(),
            Size.builder().sizeId("size_m").name("M").description("Tour de poitrine: 88-92cm").displayOrder(3).build(),
            Size.builder().sizeId("size_l").name("L").description("Tour de poitrine: 92-96cm").displayOrder(4).build(),
            Size.builder().sizeId("size_xl").name("XL").description("Tour de poitrine: 96-100cm").displayOrder(5).build(),
            Size.builder().sizeId("size_xxl").name("XXL").description("Tour de poitrine: 100-104cm").displayOrder(6).build()
        );
        sizeRepository.saveAll(sizes);
        log.info("Sizes seeded: {}", sizes.size());
    }

    private void seedProducts() {
        List<Product> products = List.of(
            // Traditionnel products
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Karakou Algérois")
                .description("Magnifique karakou traditionnel algérois en velours bordeaux, brodé à la main avec des fils d'or. Parfait pour les mariages et cérémonies.")
                .categoryId("cat_traditionnel")
                .price(85000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=800&q=80",
                    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80"
                ))
                .colors(Arrays.asList("Bordeaux", "Doré", "Noir"))
                .sizesAvailable(Arrays.asList("S", "M", "L", "XL"))
                .stock(5)
                .status("disponible")
                .featured(true)
                .build(),
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Caftan Marocain-Algérien")
                .description("Caftan luxueux mêlant les traditions marocaines et algériennes. Tissu satiné avec broderies dorées.")
                .categoryId("cat_traditionnel")
                .price(120000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80",
                    "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=800&q=80"
                ))
                .colors(Arrays.asList("Vert Émeraude", "Doré", "Bleu Marine"))
                .sizesAvailable(Arrays.asList("S", "M", "L", "XL", "XXL"))
                .stock(3)
                .status("disponible")
                .featured(true)
                .build(),
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Robe Kabyle Traditionnelle")
                .description("Robe kabyle authentique avec ses motifs berbères caractéristiques. Fabriquée avec des tissus de qualité.")
                .categoryId("cat_traditionnel")
                .price(45000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=800&q=80",
                    "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=800&q=80"
                ))
                .colors(Arrays.asList("Jaune", "Rouge", "Bleu"))
                .sizesAvailable(Arrays.asList("S", "M", "L", "XL"))
                .stock(8)
                .status("disponible")
                .featured(false)
                .build(),
            // Moderne products
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Robe de Soirée Élégante")
                .description("Robe de soirée moderne avec une touche algérienne subtile. Coupe sirène flatteuse.")
                .categoryId("cat_moderne")
                .price(65000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
                    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80"
                ))
                .colors(Arrays.asList("Noir", "Bordeaux", "Bleu Marine"))
                .sizesAvailable(Arrays.asList("XS", "S", "M", "L", "XL"))
                .stock(6)
                .status("disponible")
                .featured(true)
                .build(),
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Ensemble Tailleur Chic")
                .description("Ensemble tailleur professionnel avec des détails orientaux discrets. Parfait pour le bureau.")
                .categoryId("cat_moderne")
                .price(55000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
                    "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=80"
                ))
                .colors(Arrays.asList("Noir", "Beige", "Gris"))
                .sizesAvailable(Arrays.asList("S", "M", "L", "XL"))
                .stock(10)
                .status("disponible")
                .featured(false)
                .build(),
            // Sur Mesure products
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Création Sur Mesure - Karakou")
                .description("Karakou entièrement personnalisé selon vos mesures et préférences. Choix des tissus, broderies et couleurs.")
                .categoryId("cat_sur_mesure")
                .price(150000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80"
                ))
                .colors(Arrays.asList("Au choix"))
                .sizesAvailable(Arrays.asList("Sur Mesure"))
                .stock(99)
                .status("disponible")
                .isCustom(true)
                .featured(true)
                .build(),
            Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name("Robe de Mariée Sur Mesure")
                .description("Robe de mariée de vos rêves, créée spécialement pour vous. Consultation personnalisée incluse.")
                .categoryId("cat_sur_mesure")
                .price(200000.0)
                .images(Arrays.asList(
                    "https://images.unsplash.com/photo-1519657814959-e2c6853b4e08?w=800&q=80"
                ))
                .colors(Arrays.asList("Blanc", "Ivoire", "Champagne"))
                .sizesAvailable(Arrays.asList("Sur Mesure"))
                .stock(99)
                .status("disponible")
                .isCustom(true)
                .featured(true)
                .build()
        );
        
        productRepository.saveAll(products);
        log.info("Products seeded: {}", products.size());
    }

    private void createAdminUser() {
        User admin = User.builder()
                .userId("user_admin_" + UUID.randomUUID().toString().substring(0, 8))
                .email("admin@kary.dz")
                .name("Admin KARY")
                .role("admin")
                .build();
        userRepository.save(admin);
        log.info("Admin user created: admin@kary.dz");
    }
}
