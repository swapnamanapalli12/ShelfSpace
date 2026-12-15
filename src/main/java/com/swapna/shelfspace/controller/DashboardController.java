
package com.swapna.shelfspace.controller;
//import com.swapna.shelfspace.entity.Book;
import com.swapna.shelfspace.service.DashboardService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/statistics")
    public Map<String, Long> getStatistics() {
        return service.getStatistics();
    }
}

