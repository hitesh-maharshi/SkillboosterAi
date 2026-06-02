package test.service.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import test.service.dto.QuestionResult;
import test.service.dto.Questions;

import test.service.pojo.TestPojo;
import test.service.repository.TestRepo;

import java.util.ArrayList;
import java.util.List;

@Service
public class EvaluationService {

    @Autowired
    private TestRepo testrepo;

    public List<QuestionResult> evaluate(
            List<Questions> fullList,
            List<String> userAnswers
    ) {

        List<QuestionResult> resultList =
                new ArrayList<>();

        int score = 0;

        for (int i = 0; i < fullList.size(); i++) {

            Questions q =
                    fullList.get(i);

            String userAns =
                    userAnswers.get(i);

            QuestionResult result =
                    new QuestionResult();

            // QUESTION
            result.setQuestion(
                    q.getQuestion()
            );

            // USER ANSWER
            result.setUserAnswer(
                    userAns
            );

            // CORRECT ANSWER
            result.setCorrectAnswer(
                    q.getAnswer()
            );

            // SCORE CHECK
            if (userAns != null && userAns.equalsIgnoreCase(q.getAnswer())) {

                score++;
            }

            resultList.add(result);
        }

        // SAVE TEST RESULT

        TestPojo testPojo =
                new TestPojo();

        testPojo.setScore(score);

        // TODO: Replace with dynamic user ID from authenticated context
        testPojo.setUserId(2L);

        // pdf path if needed later
        testPojo.setPath(null);

        testrepo.save(testPojo);

        return resultList;
    }
}