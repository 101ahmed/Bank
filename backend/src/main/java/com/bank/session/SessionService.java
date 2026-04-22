package com.bank.session;

import com.bank.model.AuthToken;
import com.bank.repository.AuthTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class SessionService {

  private final AuthTokenRepository tokens;

  public SessionService(AuthTokenRepository tokens) {
    this.tokens = tokens;
  }

  @Transactional
  public String createToken(String customerId) {
    String token = UUID.randomUUID().toString();
    tokens.save(new AuthToken(token, customerId));
    return token;
  }

  @Transactional(readOnly = true)
  public Optional<String> resolveCustomerId(String bearerToken) {
    if (bearerToken == null || bearerToken.isBlank()) {
      return Optional.empty();
    }
    return tokens.findById(bearerToken.trim()).map(AuthToken::getCustomerId);
  }

  @Transactional
  public void revoke(String token) {
    if (token != null && !token.isBlank()) {
      tokens.deleteById(token.trim());
    }
  }
}
