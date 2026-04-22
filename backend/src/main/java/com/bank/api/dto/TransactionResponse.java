package com.bank.api.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(
    String id,
    Instant createdAt,
    String type,
    String typeLabelAr,
    BigDecimal amount,
    String accountId,
    String relatedAccountId
) {}
