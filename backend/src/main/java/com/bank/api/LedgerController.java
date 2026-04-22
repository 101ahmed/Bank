package com.bank.api;

import com.bank.api.dto.TransactionResponse;
import com.bank.model.LedgerEntry;
import com.bank.service.BankService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class LedgerController {

  private final BankService bank;
  private final AuthSupport auth;

  public LedgerController(BankService bank, AuthSupport auth) {
    this.bank = bank;
    this.auth = auth;
  }

  @GetMapping({"/api/transactions", "/api/accounts/transactions"})
  public List<TransactionResponse> myTransactions(
      @RequestHeader("Authorization") String authorization,
      @RequestParam(name = "limit", required = false, defaultValue = "50") int limit) {
    String customerId = auth.requireCustomerId(authorization);
    int safeLimit = Math.min(Math.max(limit, 1), 200);
    return bank.listLedgerForCustomer(customerId, safeLimit).stream()
        .map(this::toDto)
        .toList();
  }

  private TransactionResponse toDto(LedgerEntry e) {
    return new TransactionResponse(
        e.getId(),
        e.getCreatedAt(),
        e.getType().name(),
        e.getType().getLabelAr(),
        e.getAmount(),
        e.getAccountId(),
        e.getRelatedAccountId());
  }
}
