package com.atmosense.service;

import com.atmosense.model.SimulationResult;
import com.atmosense.repository.SimulationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SimulationService {

    private final SimulationRepository simulationRepository;

    public SimulationService(SimulationRepository simulationRepository) {
        this.simulationRepository = simulationRepository;
    }

    public SimulationResult simulate(double x, double y, double z, double A, double k, double m) {
        double concentration = A * Math.exp(-k * (x * x + y * y)) * Math.exp(-m * z * z);
        double dCdx = -2 * k * x * concentration;
        double dCdy = -2 * k * y * concentration;
        double dCdz = -2 * m * z * concentration;
        double gradientMag = Math.sqrt(dCdx * dCdx + dCdy * dCdy + dCdz * dCdz);
        String interpretation = interpret(concentration);

        SimulationResult result = new SimulationResult();
        result.setTimestamp(LocalDateTime.now());
        result.setX(x);
        result.setY(y);
        result.setZ(z);
        result.setA(A);
        result.setK(k);
        result.setM(m);
        result.setConcentration(concentration);
        result.setdCdx(dCdx);
        result.setdCdy(dCdy);
        result.setdCdz(dCdz);
        result.setGradientMag(gradientMag);
        result.setInterpretation(interpretation);

        simulationRepository.save(result);
        return result;
    }

    public List<SimulationResult> getHistory() {
        return simulationRepository.findAllOrderByTimestampDesc();
    }

    private String interpret(double concentration) {
        if (concentration > 80) {
            return "¡MUY PELIGROSO! Concentración extremadamente alta (" + String.format("%.1f", concentration) + " µg/m³). Riesgo severo para la salud. Evite exposición.";
        } else if (concentration > 40) {
            return "PELIGROSO. Concentración elevada (" + String.format("%.1f", concentration) + " µg/m³). Puede afectar grupos sensibles (niños, ancianos, asmáticos).";
        } else if (concentration > 10) {
            return "MODERADO. Calidad del aire aceptable (" + String.format("%.1f", concentration) + " µg/m³), pero puede haber riesgo para personas muy sensibles.";
        } else {
            return "BAJO. Calidad del aire buena (" + String.format("%.1f", concentration) + " µg/m³). No se esperan afectaciones a la salud.";
        }
    }
}