package test.service.dto;

import lombok.Data;

import java.util.List;

@Data
public class OnlyQuestions {
    private String question;
    private List<String> options;
}
