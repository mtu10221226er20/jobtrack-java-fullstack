package com.jobtrack.security;

import java.time.Instant;

/**
 * Builds the small JSON error body returned by the security layer. Kept dependency free
 * so it works with any JSON stack (Jackson 2 or Jackson 3) and inside filters, where no
 * message converters are available.
 */
final class ApiErrorJson {

    private ApiErrorJson() {
    }

    static String build(int status, String error, String message, String path) {
        return "{\"timestamp\":\"" + escape(Instant.now().toString()) + "\","
                + "\"status\":" + status + ","
                + "\"error\":\"" + escape(error) + "\","
                + "\"message\":\"" + escape(message) + "\","
                + "\"path\":\"" + escape(path) + "\"}";
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        StringBuilder out = new StringBuilder(value.length() + 8);
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> out.append("\\\"");
                case '\\' -> out.append("\\\\");
                case '\n' -> out.append("\\n");
                case '\r' -> out.append("\\r");
                case '\t' -> out.append("\\t");
                default -> {
                    if (c < 0x20) {
                        out.append(String.format("\\u%04x", (int) c));
                    } else {
                        out.append(c);
                    }
                }
            }
        }
        return out.toString();
    }
}
