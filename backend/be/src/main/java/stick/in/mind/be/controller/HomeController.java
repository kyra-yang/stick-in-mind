package stick.in.mind.be.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController 
public class HomeController {
    @GetMapping("/")
    public String home() {
        return "h";
    }

    @GetMapping("/secured")
    public String secured() {
        return "s";
    }
}
