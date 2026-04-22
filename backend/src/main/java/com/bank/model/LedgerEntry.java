package com.bank.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ledger_entries")
public class LedgerEntry {

  @Id
  @Column(length = 36)
  private String id;

  @Column(nullable = false)
  private Instant createdAt;

  @Column(name = "owner_customer_id", nullable = false, length = 36)
  private String ownerCustomerId;

  @Column(name = "account_id", nullable = false, length = 36)
  private String accountId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 32)
  private TransactionType type;

  @Column(nullable = false, precision = 19, scale = 4)
  private BigDecimal amount;

  @Column(name = "related_account_id", length = 36)
  private String relatedAccountId;

  protected LedgerEntry() {}

  public static LedgerEntry create(
      String ownerCustomerId,
      String accountId,
      TransactionType type,
      BigDecimal amount,
      String relatedAccountId) {
    LedgerEntry e = new LedgerEntry();
    e.id = UUID.randomUUID().toString();
    e.createdAt = Instant.now();
    e.ownerCustomerId = ownerCustomerId;
    e.accountId = accountId;
    e.type = type;
    e.amount = amount;
    e.relatedAccountId = relatedAccountId;
    return e;
  }

  public String getId() {
    return id;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public String getOwnerCustomerId() {
    return ownerCustomerId;
  }

  public String getAccountId() {
    return accountId;
  }

  public TransactionType getType() {
    return type;
  }

  public BigDecimal getAmount() {
    return amount;
  }

  public String getRelatedAccountId() {
    return relatedAccountId;
  }
}
