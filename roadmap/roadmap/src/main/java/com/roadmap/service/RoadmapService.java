package com.roadmap.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RoadmapService {

    private final ChatClient chatClient;

    public RoadmapService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String giveRoadmap(String topic) {

        String prompt = """
                Create a complete professional learning roadmap for the topic: %s
                
                Requirements:
                1. Divide roadmap into Beginner, Intermediate, and Advanced levels
                2. Include important concepts in proper order
                3. Mention tools, frameworks, and technologies
                4. Include hands-on projects for each level
                5. Add recommended practice areas
                6. Add real-world industry skills
                7. Format response in clean markdown
                8. Use headings, bullet points, and numbering
                9. Keep roadmap practical and industry-ready
                10. Add estimated learning timeline
                
                Output Format:
                
                # Topic Name
                
                ## Beginner Level
                - Concepts
                - Tools
                - Projects
                
                ## Intermediate Level
                - Concepts
                - Tools
                - Projects
                
                ## Advanced Level
                - Concepts
                - Architecture
                - Real-world Projects
                
                ## Final Recommendations
                - Best Resources
                - GitHub Projects
                - Practice Platforms
                """
                .formatted(topic);

        return chatClient
                .prompt()
                .system("""
                        You are an expert roadmap generator and senior software architect.
                        
                        Your job is to create highly structured, practical, industry-level learning roadmaps.
                        
                        Rules:
                        - Always generate step-by-step progression
                        - Keep roadmap beginner-friendly
                        - Use modern technologies only
                        - Focus on real-world skills
                        - Avoid vague explanations
                        - Make output visually clean
                        """)
                .user(prompt)
                .call()
                .content();
    }
}