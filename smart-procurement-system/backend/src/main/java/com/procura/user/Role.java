package com.procura.user;

import java.util.Arrays;
import java.util.List;

public enum Role {
    ADMIN(
        "Administrator",
        "Full access to procurement, approvals, suppliers, and user administration.",
        List.of("orders:write", "orders:delete", "suppliers:write", "suppliers:delete", "requisitions:write", "requisitions:approve", "requisitions:delete", "users:view", "users:manage")
    ),
    MANAGER(
        "Manager",
        "Oversee purchase orders, manage suppliers, approve requisitions, and view team members.",
        List.of("orders:write", "orders:delete", "suppliers:write", "suppliers:delete", "requisitions:write", "requisitions:approve", "requisitions:delete", "users:view")
    ),
    PROCUREMENT_OFFICER(
        "Procurement Officer",
        "Create and manage purchase orders, suppliers, and requisitions.",
        List.of("orders:write", "suppliers:write", "requisitions:write")
    ),
    FINANCE_REVIEWER(
        "Finance Reviewer",
        "Audit procurement spend and approve or reject requisitions.",
        List.of("requisitions:write", "requisitions:approve")
    ),
    REQUESTER(
        "Requester",
        "Submit purchase requisitions and track order status.",
        List.of("requisitions:write")
    );

    private final String label;
    private final String description;
    private final List<String> permissions;

    Role(String label, String description, List<String> permissions) {
        this.label = label;
        this.description = description;
        this.permissions = permissions;
    }

    public String getLabel() { return label; }
    public String getDescription() { return description; }
    public List<String> getPermissions() { return permissions; }

    public static Role from(String value) {
        if (value == null || value.isBlank()) {
            return REQUESTER;
        }
        String normalized = value.trim();
        return Arrays.stream(values())
            .filter(r -> r.name().equalsIgnoreCase(normalized) || r.label.equalsIgnoreCase(normalized))
            .findFirst()
            .orElse(REQUESTER);
    }
}
