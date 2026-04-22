package com.bank.api.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record OpenAccountRequest(
    @NotNull BigDecimal initialDeposit
) {}
