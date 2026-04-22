package com.bank.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "auth_tokens")
public class AuthToken {

  @Id
  @Column(length = 36)
  private String token;

  @Column(name = "customer_id", nullable = false, length = 36)
  private String customerId;

  protected AuthToken() {}

  public AuthToken(String token, String customerId) {
    this.token = token;
    this.customerId = customerId;
  }

  public String getToken() {
    return token;
  }

  public String getCustomerId() {
    return customerId;
  }
}
