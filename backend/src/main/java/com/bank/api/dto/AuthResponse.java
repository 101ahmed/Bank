package com.bank.api.dto;

public record AuthResponse(String token, String customerId, String fullName) {}
