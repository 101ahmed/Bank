package com.bank.repository;

import com.bank.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, String> {

  Optional<Customer> findByNormalizedFullName(String normalizedFullName);

  boolean existsByNormalizedFullName(String normalizedFullName);
}
