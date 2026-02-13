package com.kary.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.kary.entity.Order;
import com.kary.entity.OrderItem;
import com.kary.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final OrderRepository orderRepository;
    
    private static final DeviceRgb BORDEAUX = new DeviceRgb(74, 4, 4);
    private static final DeviceRgb GOLD = new DeviceRgb(212, 175, 55);

    public byte[] generateInvoice(String orderId) {
        Optional<Order> orderOpt = orderRepository.findByOrderId(orderId);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Commande non trouvée");
        }

        Order order = orderOpt.get();
        
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf, PageSize.A4);
            document.setMargins(40, 40, 40, 40);

            // Header
            Paragraph header = new Paragraph("KARY")
                    .setFontSize(28)
                    .setFontColor(BORDEAUX)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setBold();
            document.add(header);

            Paragraph subtitle = new Paragraph("Atelier de Couture Algérien")
                    .setFontSize(12)
                    .setFontColor(GOLD)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(subtitle);

            // Invoice title
            Paragraph invoiceTitle = new Paragraph("FACTURE")
                    .setFontSize(20)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(20)
                    .setBold();
            document.add(invoiceTitle);

            // Order info
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
                    .withZone(ZoneId.systemDefault());
            
            Paragraph orderInfo = new Paragraph()
                    .add("N° Commande: " + order.getOrderId() + "\n")
                    .add("Date: " + formatter.format(order.getCreatedAt()) + "\n")
                    .add("Statut: " + order.getStatus())
                    .setFontSize(11)
                    .setMarginTop(20);
            document.add(orderInfo);

            // Shipping address
            if (order.getShippingName() != null) {
                Paragraph shippingHeader = new Paragraph("Adresse de livraison:")
                        .setBold()
                        .setMarginTop(15);
                document.add(shippingHeader);

                Paragraph shippingInfo = new Paragraph()
                        .add(order.getShippingName() + "\n")
                        .add(order.getShippingAddress() != null ? order.getShippingAddress() + "\n" : "")
                        .add(order.getShippingCity() != null ? order.getShippingCity() + ", " : "")
                        .add(order.getShippingWilaya() != null ? order.getShippingWilaya() + "\n" : "")
                        .add(order.getShippingPhone() != null ? "Tél: " + order.getShippingPhone() : "")
                        .setFontSize(10);
                document.add(shippingInfo);
            }

            // Items table
            Table table = new Table(UnitValue.createPercentArray(new float[]{4, 1, 1, 2, 2}))
                    .setWidth(UnitValue.createPercentValue(100))
                    .setMarginTop(25);

            // Table header
            String[] headers = {"Produit", "Taille", "Couleur", "Quantité", "Prix"};
            for (String h : headers) {
                Cell cell = new Cell()
                        .add(new Paragraph(h).setBold())
                        .setBackgroundColor(BORDEAUX)
                        .setFontColor(ColorConstants.WHITE)
                        .setPadding(8);
                table.addHeaderCell(cell);
            }

            // Table rows
            for (OrderItem item : order.getItems()) {
                table.addCell(new Cell().add(new Paragraph(item.getProductName() != null ? item.getProductName() : "Produit")).setPadding(5));
                table.addCell(new Cell().add(new Paragraph(item.getSize() != null ? item.getSize() : "-")).setPadding(5));
                table.addCell(new Cell().add(new Paragraph(item.getColor() != null ? item.getColor() : "-")).setPadding(5));
                table.addCell(new Cell().add(new Paragraph(String.valueOf(item.getQuantity()))).setPadding(5));
                table.addCell(new Cell().add(new Paragraph(String.format("%,.0f DZD", item.getPrice() * item.getQuantity()))).setPadding(5));
            }

            document.add(table);

            // Total
            Paragraph total = new Paragraph("TOTAL: " + String.format("%,.0f DZD", order.getTotal()))
                    .setFontSize(16)
                    .setBold()
                    .setTextAlignment(TextAlignment.RIGHT)
                    .setMarginTop(20)
                    .setFontColor(BORDEAUX);
            document.add(total);

            // Payment method
            String paymentMethodText = switch (order.getPaymentMethod()) {
                case "cib" -> "Carte CIB";
                case "edahabia" -> "Carte Edahabia";
                default -> "Paiement à la livraison";
            };
            
            Paragraph payment = new Paragraph("Mode de paiement: " + paymentMethodText)
                    .setFontSize(10)
                    .setTextAlignment(TextAlignment.RIGHT);
            document.add(payment);

            // Footer
            Paragraph footer = new Paragraph("Merci pour votre confiance!")
                    .setFontSize(12)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(40)
                    .setFontColor(GOLD);
            document.add(footer);

            Paragraph contact = new Paragraph("Contact: contact@kary.dz | +213 XX XX XX XX")
                    .setFontSize(9)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(contact);

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Error generating invoice: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération de la facture");
        }
    }
}
