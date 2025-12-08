package com.Polizen.PolicyAssign.enums;

public enum PolicyTypes {
    LIFE("Life"),
    HEALTH("Health"),
    VEHICLE("Vehicle"),
    AUTO("Auto"),
    TRAVEL("Travel");


    private final String label;

    PolicyTypes(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
