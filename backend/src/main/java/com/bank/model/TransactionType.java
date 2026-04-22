package com.bank.model;

public enum TransactionType {
  ACCOUNT_OPEN("فتح حساب"),
  DEPOSIT("إيداع"),
  WITHDRAW("سحب"),
  TRANSFER_OUT("تحويل صادر"),
  TRANSFER_IN("تحويل وارد");

  private final String labelAr;

  TransactionType(String labelAr) {
    this.labelAr = labelAr;
  }

  public String getLabelAr() {
    return labelAr;
  }
}
