package com.bank.repository;

import com.bank.model.LedgerEntry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, String> {

  List<LedgerEntry> findByOwnerCustomerIdOrderByCreatedAtDesc(String ownerCustomerId, Pageable pageable);
}
