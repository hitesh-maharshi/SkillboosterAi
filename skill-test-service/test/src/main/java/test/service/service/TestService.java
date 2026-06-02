package test.service.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import test.service.dto.OnlyQuestions;
import test.service.dto.Questions;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TestService {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    public List<Questions> giveQuestions(String topic) throws JsonProcessingException {
        String prompt = """
     Generate 10 multiple-choice questions (MCQs) on the topic: %s in STRICT JSON format.

     Rules:
    - Return ONLY a JSON array
     -  Do NOT include any markdown (like ```json)
    - Each question must have exactly 4 options
     - The answer must match the correct option label (e.g., "(A)")

     Format:
   [
    {
     "question": "Question text here",
     "options": ["(A) Option 1", "(B) Option 2", "(C) Option 3", "(D) Option 4"],
     "answer": "(A)"
     }
   ]
   Note: The answer field must be exactly "(A)", "(B)", "(C)", or "(D)".
""".formatted(topic);

        String response = chatClient.prompt(prompt)
                .call()
                .content();

        response = response.replaceAll("```json", "")
                .replaceAll("```", "")
                .trim();

        return objectMapper.readValue(response, new TypeReference<List<Questions>>() {});
    }

    public List<OnlyQuestions> showQuestions(List<Questions> fullList) {

        return fullList.stream()
                .map(q -> {
                    OnlyQuestions o = new OnlyQuestions();
                    o.setQuestion(q.getQuestion());
                    o.setOptions(q.getOptions());
                    return o;
                })
                .toList();
    }
}

