package test.service.service;

import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;

import jakarta.servlet.http.HttpServletResponse;

import lombok.AllArgsConstructor;

import org.springframework.stereotype.Service;

import test.service.dto.QuestionResult;

import java.awt.*;
import java.util.List;

@Service
@AllArgsConstructor
public class PdfService {

    public void generatePdf(
            List<QuestionResult> results,
            HttpServletResponse response
    ) {

        try {

            // PDF response type
            response.setContentType(
                    "application/pdf"
            );

            response.setHeader(
                    "Content-Disposition",
                    "attachment; filename=result.pdf"
            );

            // create document
            Document document =
                    new Document();

            PdfWriter.getInstance(
                    document,
                    response.getOutputStream()
            );

            document.open();

            // TITLE FONT

            Font titleFont =
                    FontFactory.getFont(
                            FontFactory.HELVETICA_BOLD,
                            22,
                            Color.BLUE
                    );

            // NORMAL FONT

            Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Color.DARK_GRAY);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12, Color.BLACK);

            // TITLE

            Paragraph title =
                    new Paragraph(
                            "Test Result Report",
                            titleFont
                    );

            title.setSpacingAfter(20);

            document.add(title);

            int count = 1;

            // LOOP RESULTS

            for (QuestionResult result : results) {

                document.add(
                        new Paragraph(
                                "Question " + count,
                                subTitleFont
                        )
                );

                document.add(
                        new Paragraph(
                                "Question: "
                                        + result.getQuestion(),
                                normalFont
                        )
                );

                document.add(
                        new Paragraph(
                                "Your Answer: "
                                        + result.getUserAnswer(),
                                normalFont
                        )
                );

                document.add(
                        new Paragraph(
                                "Correct Answer: "
                                        + result.getCorrectAnswer(),
                                normalFont
                        )
                );

                document.add(
                        new Paragraph(
                                "-----------------------------------"
                        )
                );

                count++;
            }

            document.close();

        } catch (Exception e) {

            throw new RuntimeException(
                    "PDF Error : "
                            + e.getMessage()
            );
        }
    }
}