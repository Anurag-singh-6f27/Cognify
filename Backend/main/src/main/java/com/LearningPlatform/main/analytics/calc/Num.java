package com.LearningPlatform.main.analytics.calc;

/** Division and rounding that never produce NaN or Infinity. */
public final class Num {

    private Num() {
    }

    public static double div(double a, double b) {
        return b == 0 ? 0 : a / b;
    }

    public static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    public static double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    public static double round3(double v) {
        return Math.round(v * 1000.0) / 1000.0;
    }
}
