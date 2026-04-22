package com.bank.api;

import com.bank.api.dto.AccountResponse;
import com.bank.api.dto.AmountRequest;
import com.bank.api.dto.OpenAccountRequest;
import com.bank.api.dto.TransferRequest;
import com.bank.model.Account;
import com.bank.service.BankService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

  private final BankService bank;
  private final AuthSupport auth;

  public AccountController(BankService bank, AuthSupport auth) {
    this.bank = bank;
    this.auth = auth;
  }

  @GetMapping
  public List<AccountResponse> myAccounts(@RequestHeader("Authorization") String authorization) {
    String customerId = auth.requireCustomerId(authorization);
    return bank.listAccountsForCustomer(customerId).stream()
        .map(a -> new AccountResponse(a.getId(), a.getBalance()))
        .toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public AccountResponse open(
      @RequestHeader("Authorization") String authorization,
      @Valid @RequestBody OpenAccountRequest req) {
    String customerId = auth.requireCustomerId(authorization);
    Account a = bank.openAccount(customerId, req.initialDeposit());
    return new AccountResponse(a.getId(), a.getBalance());
  }

  @PostMapping("/{accountId}/deposit")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deposit(
      @RequestHeader("Authorization") String authorization,
      @PathVariable String accountId,
      @Valid @RequestBody AmountRequest body) {
    String customerId = auth.requireCustomerId(authorization);
    requireOwner(accountId, customerId);
    bank.deposit(accountId, body.amount());
  }

  @PostMapping("/{accountId}/withdraw")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void withdraw(
      @RequestHeader("Authorization") String authorization,
      @PathVariable String accountId,
      @Valid @RequestBody AmountRequest body) {
    String customerId = auth.requireCustomerId(authorization);
    requireOwner(accountId, customerId);
    bank.withdraw(accountId, body.amount());
  }

  @PostMapping("/transfer")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void transfer(
      @RequestHeader("Authorization") String authorization,
      @Valid @RequestBody TransferRequest body) {
    String customerId = auth.requireCustomerId(authorization);
    requireOwner(body.fromAccountId(), customerId);
    bank.transfer(body.fromAccountId(), body.toAccountId(), body.amount());
  }

  private void requireOwner(String accountId, String customerId) {
    var acc = bank.getAccount(accountId);
    if (acc.isEmpty() || !acc.get().getOwnerCustomerId().equals(customerId)) {
      throw new SecurityException("لا يمكنك تنفيذ هذه العملية على هذا الحساب");
    }
  }

}
