package com.bank.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "accounts")
public class Account {

  @Id
  @Column(length = 36)
  private String id;

  @Column(name = "owner_customer_id", nullable = false, length = 36)
  private String ownerCustomerId;

  @Column(nullable = false, precision = 19, scale = 4)
  private BigDecimal balance;

  protected Account() {}

  public static Account createNew(String ownerCustomerId, BigDecimal initialBalance) {
    Account a = new Account();
    a.id = UUID.randomUUID().toString();
    a.ownerCustomerId = Objects.requireNonNull(ownerCustomerId, "ownerCustomerId");
    a.balance = initialBalance != null ? initialBalance : BigDecimal.ZERO;
    if (a.balance.signum() < 0) {
      throw new IllegalArgumentException("negative initial balance");
    }
    return a;
  }

  public String getId() {
    return id;
  }

  public String getOwnerCustomerId() {
    return ownerCustomerId;
  }

  public BigDecimal getBalance() {
    return balance;
  }

  public void setBalance(BigDecimal balance) {
    this.balance = Objects.requireNonNull(balance);
  }
}
