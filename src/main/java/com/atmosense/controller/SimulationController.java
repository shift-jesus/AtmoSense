package com.atmosense.controller;

import com.atmosense.model.SimulationResult;
import com.atmosense.service.SimulationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SimulationController {

    private final SimulationService simulationService;

    public SimulationController(SimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @PostMapping("/simulate")
    public ResponseEntity<SimulationResult> simulate(@RequestBody Map<String, Double> params) {
        Double x = params.get("x");
        Double y = params.get("y");
        Double z = params.get("z");
        Double A = params.get("A");
        Double k = params.get("k");
        Double m = params.get("m");

        if (x == null || y == null || z == null || A == null || k == null || m == null) {
            return ResponseEntity.badRequest().build();
        }

        SimulationResult result = simulationService.simulate(x, y, z, A, k, m);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/history")
    public ResponseEntity<List<SimulationResult>> getHistory() {
        return ResponseEntity.ok(simulationService.getHistory());
    }
}
