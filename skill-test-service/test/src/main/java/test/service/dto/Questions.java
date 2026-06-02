package test.service.dto;

import lombok.Data;

import java.util.List;

@Data
public class Questions {
    private String question;
    private List<String> options;
    private String answer; // correct answer
}
