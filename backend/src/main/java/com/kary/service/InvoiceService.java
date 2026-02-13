package com.kary.service;

import com.kary.model.Order;
import com.kary.model.User;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.File;
import java.io.FileOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Slf4j
@Service
public class InvoiceService {

    @Value("${app.invoices.dir:invoices}")
    private String invoicesDir;

    @PostConstruct
    public void init() {
        File dir = new File(invoicesDir);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    public String generateInvoice(Order order, User user) {
        String filename = "facture_" + order.getOrderId() + ".pdf";
        String filepath = invoicesDir + "/" + filename;

        try {
            PdfWriter writer = new PdfWriter(new FileOutputStream(filepath));
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            // Colors
            DeviceRgb primaryColor = new DeviceRgb(74, 4, 4);
            DeviceRgb goldColor = new DeviceRgb(212, 175, 55);

            // Header
            Paragraph title = new Paragraph("KARY - Atelier de Couture")
                    .setFontSize(24)
                    .setFontColor(primaryColor)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(title);

            Paragraph subtitle = new Paragraph("Algérie")
                    .setFontSize(12)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(subtitle);

            document.add(new Paragraph("\n"));

            // Invoice info
            document.add(new Paragraph("Facture N°: " + order.getOrderId()).setBold());
            document.add(new Paragraph("Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))));
            document.add(new Paragraph("Client: " + (user != null ? user.getName() : "N/A")));
            document.add(new Paragraph("Email: " + (user != null ? user.getEmail() : "N/A")));

            document.add(new Paragraph("\n"));

            // Items table
            Table table = new Table(UnitValue.createPercentArray(new float[]{4, 1.5f, 1, 2, 2}));
            table.setWidth(UnitValue.createPercentValue(100));

            // Header row
            table.addHeaderCell(createHeaderCell("Article"));
            table.addHeaderCell(createHeaderCell("Taille"));
            table.addHeaderCell(createHeaderCell("Qté"));
            table.addHeaderCell(createHeaderCell("Prix Unit."));
            table.addHeaderCell(createHeaderCell("Total"));

            // Items
            for (var item : order.getItems()) {
                table.addCell(new Cell().add(new Paragraph(item.getName())));
                table.addCell(new Cell().add(new Paragraph(item.getSize())));
                table.addCell(new Cell().add(new Paragraph(String.valueOf(item.getQuantity()))));
                table.addCell(new Cell().add(new Paragraph(String.format("%.2f DZD", item.getPrice()))));
                table.addCell(new Cell().add(new Paragraph(String.format("%.2f DZD", item.getPrice() * item.getQuantity()))));
            }

            // Total row
            table.addCell(new Cell(1, 4).add(new Paragraph("Total:").setBold()).setTextAlignment(TextAlignment.RIGHT));
            table.addCell(new Cell().add(new Paragraph(String.format("%.2f DZD", order.getTotal())).setBold()));

            document.add(table);

            document.add(new Paragraph("\n"));
            document.add(new Paragraph("Merci pour votre confiance!"));
            document.add(new Paragraph("KARY - L'élégance algérienne"));

            document.close();

            return "/invoices/" + filename;
        } catch (Exception e) {
            log.error("Error generating invoice", e);
            return null;
        }
    }

    private Cell createHeaderCell(String text) {
        return new Cell()
                .add(new Paragraph(text).setBold())
                .setBackgroundColor(new DeviceRgb(74, 4, 4))
                .setFontColor(ColorConstants.WHITE)
                .setTextAlignment(TextAlignment.CENTER);
    }
}
