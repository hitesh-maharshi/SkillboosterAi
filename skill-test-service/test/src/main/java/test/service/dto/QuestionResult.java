package test.service.dto;

import lombok.Data;

@Data
public class QuestionResult {
    private String question;
    private String userAnswer;
    private String correctAnswer;

}
