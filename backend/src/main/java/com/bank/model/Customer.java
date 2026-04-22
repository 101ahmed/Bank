package com.bank.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "customers")
public class Customer {

  @Id
  @Column(length = 36)
  private String id;

  @Column(nullable = false)
  private String fullName;

  @Column(nullable = false, unique = true, length = 768)
  private String normalizedFullName;

  @Column(nullable = false)
  private String pinHash;

  protected Customer() {}

  public static Customer createNew(String fullName, String pinHash) {
    String trimmed = Objects.requireNonNull(fullName, "fullName").trim();
    if (trimmed.isEmpty()) {
      throw new IllegalArgumentException("fullName required");
    }
    Customer c = new Customer();
    c.id = UUID.randomUUID().toString();
    c.fullName = trimmed;
    c.normalizedFullName = trimmed.toLowerCase();
    c.pinHash = Objects.requireNonNull(pinHash, "pinHash");
    return c;
  }

  public String getId() {
    return id;
  }

  public String getFullName() {
    return fullName;
  }

  public String getPinHash() {
    return pinHash;
  }

  public String getNormalizedFullName() {
    return normalizedFullName;
  }
}
