package cn.anfang.mvp.domain;

public enum PrescriptionStatus {
  PENDING_REVIEW("待审核"), REVIEW_APPROVED("审核通过"), REVIEW_REJECTED("审核驳回"),
  DISPENSING("调剂中"), DISPENSING_FAILED("调剂失败"), READY_FOR_DELIVERY("待配送"),
  DELIVERING("配送中"), DELIVERY_FAILED("配送失败"), SIGNED("已签收"),
  COMPLETED("已完成"), CANCELLED("已取消"), EXPIRED("已过期");

  private final String label;
  PrescriptionStatus(String label) { this.label = label; }
  public String label() { return label; }
}
