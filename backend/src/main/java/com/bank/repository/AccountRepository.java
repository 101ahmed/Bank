package com.bank.repository;

import com.bank.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountRepository extends JpaRepository<Account, String> {

  List<Account> findByOwnerCustomerIdOrderById(String ownerCustomerId);
}
