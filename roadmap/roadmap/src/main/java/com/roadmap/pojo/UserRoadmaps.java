package com.roadmap.pojo;

import lombok.Data;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Data
@Document(collection = "user_roadmaps")
public class UserRoadmaps {
    @Id
    private ObjectId id;

    private Long userId;


}
