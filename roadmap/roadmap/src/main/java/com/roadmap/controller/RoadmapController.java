package com.roadmap.controller;
import com.roadmap.dto.RoadmapRequest;
import com.roadmap.service.RoadmapService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("roadmap")
@RequiredArgsConstructor
public class RoadmapController {

    private final RoadmapService roadmapService;
    @PostMapping
    public String giveRoadmap(@RequestBody RoadmapRequest request){

        return roadmapService.giveRoadmap(request.getTopic());
    }
}
