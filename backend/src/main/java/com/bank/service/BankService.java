package com.bank.service;

import com.bank.model.Account;
import com.bank.model.Customer;
import com.bank.model.LedgerEntry;
import com.bank.model.TransactionType;
import com.bank.repository.AccountRepository;
import com.bank.repository.CustomerRepository;
import com.bank.repository.LedgerEntryRepository;
import com.bank.security.PinHasher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Service
public class BankService {

  private static final int SCALE = 2;
  private static final RoundingMode ROUND = RoundingMode.HALF_UP;

  private final CustomerRepository customers;
  private final AccountRepository accounts;
  private final LedgerEntryRepository ledgerEntries;

  public BankService(
      CustomerRepository customers, AccountRepository accounts, LedgerEntryRepository ledgerEntries) {
    this.customers = customers;
    this.accounts = accounts;
    this.ledgerEntries = ledgerEntries;
  }

  @Transactional
  public Customer registerCustomer(String fullName, String pin) {
    String key = fullName.trim().toLowerCase();
    if (customers.existsByNormalizedFullName(key)) {
      throw new IllegalStateException("يوجد عميل بهذا الاسم مسبقاً");
    }
    Customer c = Customer.createNew(fullName, PinHasher.hash(pin));
    return customers.save(c);
  }

  public Optional<Customer> findCustomerById(String id) {
    return customers.findById(id);
  }

  public Optional<Customer> findCustomerByName(String fullName) {
    return customers.findByNormalizedFullName(fullName.trim().toLowerCase());
  }

  public boolean verifyPin(Customer customer, String pin) {
    return PinHasher.verify(pin, customer.getPinHash());
  }

  @Transactional
  public Account openAccount(String customerId, BigDecimal initialDeposit) {
    if (initialDeposit == null || initialDeposit.compareTo(BigDecimal.ZERO) < 0) {
      throw new IllegalArgumentException("مبلغ غير صالح");
    }
    if (!customers.existsById(customerId)) {
      throw new IllegalArgumentException("العميل غير موجود");
    }
    Account a = Account.createNew(customerId, round(initialDeposit));
    accounts.save(a);
    appendLedger(customerId, a.getId(), TransactionType.ACCOUNT_OPEN, round(initialDeposit), null);
    return a;
  }

  public Collection<Account> listAccountsForCustomer(String customerId) {
    List<Account> list = accounts.findByOwnerCustomerIdOrderById(customerId);
    return List.copyOf(list);
  }

  public Optional<Account> getAccount(String accountId) {
    return accounts.findById(accountId);
  }

  public List<LedgerEntry> listLedgerForCustomer(String customerId, int limit) {
    return ledgerEntries.findByOwnerCustomerIdOrderByCreatedAtDesc(
        customerId, PageRequest.of(0, limit));
  }

  @Transactional
  public void deposit(String accountId, BigDecimal amount) {
    Account a = requireAccount(accountId);
    BigDecimal v = requirePositive(amount);
    a.setBalance(round(a.getBalance().add(v)));
    accounts.save(a);
    appendLedger(a.getOwnerCustomerId(), accountId, TransactionType.DEPOSIT, v, null);
  }

  @Transactional
  public void withdraw(String accountId, BigDecimal amount) {
    Account a = requireAccount(accountId);
    BigDecimal v = requirePositive(amount);
    BigDecimal next = a.getBalance().subtract(v);
    if (next.signum() < 0) {
      throw new IllegalStateException("الرصيد غير كافٍ");
    }
    a.setBalance(round(next));
    accounts.save(a);
    appendLedger(a.getOwnerCustomerId(), accountId, TransactionType.WITHDRAW, v, null);
  }

  @Transactional
  public void transfer(String fromAccountId, String toAccountId, BigDecimal amount) {
    if (fromAccountId.equals(toAccountId)) {
      throw new IllegalArgumentException("لا يمكن التحويل لنفس الحساب");
    }
    Account from = accounts.findById(fromAccountId).orElseThrow(() -> new IllegalArgumentException("الحساب غير موجود"));
    Account to = accounts.findById(toAccountId).orElseThrow(() -> new IllegalArgumentException("الحساب غير موجود"));
    BigDecimal v = requirePositive(amount);
    BigDecimal fromNext = from.getBalance().subtract(v);
    if (fromNext.signum() < 0) {
      throw new IllegalStateException("الرصيد غير كافٍ للتحويل");
    }
    from.setBalance(round(fromNext));
    to.setBalance(round(to.getBalance().add(v)));
    accounts.save(from);
    accounts.save(to);
    appendLedger(from.getOwnerCustomerId(), fromAccountId, TransactionType.TRANSFER_OUT, v, toAccountId);
    appendLedger(to.getOwnerCustomerId(), toAccountId, TransactionType.TRANSFER_IN, v, fromAccountId);
  }

  private void appendLedger(
      String ownerCustomerId,
      String accountId,
      TransactionType type,
      BigDecimal amount,
      String relatedAccountId) {
    ledgerEntries.save(LedgerEntry.create(ownerCustomerId, accountId, type, amount, relatedAccountId));
  }

  private Account requireAccount(String accountId) {
    return accounts.findById(accountId).orElseThrow(() -> new IllegalArgumentException("الحساب غير موجود"));
  }

  private static BigDecimal requirePositive(BigDecimal amount) {
    if (amount == null || amount.signum() <= 0) {
      throw new IllegalArgumentException("المبلغ يجب أن يكون موجباً");
    }
    return round(amount);
  }

  private static BigDecimal round(BigDecimal x) {
    return x.setScale(SCALE, ROUND);
  }
}
