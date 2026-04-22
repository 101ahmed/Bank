package com.bank.api.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
    @NotBlank String fullName,
    @NotBlank String pin
) {}
