package test.service.controller;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import lombok.AllArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import test.service.dto.QuestionResult;
import test.service.dto.Questions;

import test.service.service.EvaluationService;
import test.service.service.PdfService;
import test.service.service.TestService;

import java.util.List;

@RestController

@AllArgsConstructor
public class TestController {

    private final TestService testService;

    private final EvaluationService evaluationService;

    private final PdfService pdfService;

    // GENERATE TEST

    @PostMapping("/generate")
    public ResponseEntity<?> showTest(
            @RequestBody String topic,
            HttpSession session
    ) {

        try {

            List<Questions> questions =
                    testService.giveQuestions(topic);

            // store questions in session
            session.setAttribute(
                    "questions",
                    questions
            );

            return ResponseEntity.ok(
                    testService.showQuestions(questions)
            );

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Error generating test : "
                                    + e.getMessage()
                    );
        }
    }

    // SUBMIT ANSWERS

    @PostMapping("/submit")
    public ResponseEntity<?> submit(
            @RequestBody List<String> answers,
            HttpSession session
    ) {

        try {

            // get questions from session
            List<Questions> fullList =
                    (List<Questions>)
                            session.getAttribute("questions");

            if (fullList == null) {

                return ResponseEntity
                        .badRequest()
                        .body("No test found in session");
            }

            // evaluate answers
            List<QuestionResult> results =
                    evaluationService.evaluate(
                            fullList,
                            answers
                    );

            // save result in session
            session.setAttribute(
                    "results",
                    results
            );

            return ResponseEntity.ok(results);

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Error while submitting test : "
                                    + e.getMessage()
                    );
        }
    }

    // DOWNLOAD PDF

    @GetMapping("/pdf")
    public void downloadPdf(
            HttpSession session,
            HttpServletResponse response
    ) {

        List<QuestionResult> results =
                (List<QuestionResult>)
                        session.getAttribute("results");

        if (results == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        pdfService.generatePdf(
                results,
                response
        );
    }
}