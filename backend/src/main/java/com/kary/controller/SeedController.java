package com.kary.controller;

import com.kary.service.SeedService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class SeedController {

    private final SeedService seedService;

    @PostMapping("/seed")
    public Map<String, String> seed() {
        return seedService.seedDatabase();
    }
}
