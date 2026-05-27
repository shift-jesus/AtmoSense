package com.atmosense.model;

import java.time.LocalDateTime;

public class SimulationResult {

    private Long id;
    private LocalDateTime timestamp;
    private double x, y, z, A, k, m;
    private double concentration;
    private double dCdx, dCdy, dCdz;
    private double gradientMag;
    private String interpretation;

    public SimulationResult() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public double getX() {
        return x;
    }

    public void setX(double x) {
        this.x = x;
    }

    public double getY() {
        return y;
    }

    public void setY(double y) {
        this.y = y;
    }

    public double getZ() {
        return z;
    }

    public void setZ(double z) {
        this.z = z;
    }

    public double getA() {
        return A;
    }

    public void setA(double a) {
        A = a;
    }

    public double getK() {
        return k;
    }

    public void setK(double k) {
        this.k = k;
    }

    public double getM() {
        return m;
    }

    public void setM(double m) {
        this.m = m;
    }

    public double getConcentration() {
        return concentration;
    }

    public void setConcentration(double concentration) {
        this.concentration = concentration;
    }

    public double getdCdx() {
        return dCdx;
    }

    public void setdCdx(double dCdx) {
        this.dCdx = dCdx;
    }

    public double getdCdy() {
        return dCdy;
    }

    public void setdCdy(double dCdy) {
        this.dCdy = dCdy;
    }

    public double getdCdz() {
        return dCdz;
    }

    public void setdCdz(double dCdz) {
        this.dCdz = dCdz;
    }

    public double getGradientMag() {
        return gradientMag;
    }

    public void setGradientMag(double gradientMag) {
        this.gradientMag = gradientMag;
    }

    public String getInterpretation() {
        return interpretation;
    }

    public void setInterpretation(String interpretation) {
        this.interpretation = interpretation;
    }
}
