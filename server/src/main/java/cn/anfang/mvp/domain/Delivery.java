package cn.anfang.mvp.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deliveries")
public class Delivery {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String receiverName;
  private String receiverPhone;
  private String receiverAddress;
  private String carrierName;
  private String trackingNo;
  private String status;
  private LocalDateTime deliveredAt;

  protected Delivery() {}
  public Delivery(String receiverName, String receiverPhone, String receiverAddress) {
    this.receiverName = receiverName; this.receiverPhone = receiverPhone; this.receiverAddress = receiverAddress; this.status = "待创建";
  }
  public void ship(String carrierName, String trackingNo) { this.carrierName = carrierName; this.trackingNo = trackingNo; this.status = "配送中"; }
  public void sign() { this.status = "已签收"; this.deliveredAt = LocalDateTime.now(); }
  public Long getId() { return id; }
  public String getReceiverName() { return receiverName; }
  public String getReceiverPhone() { return receiverPhone; }
  public String getReceiverAddress() { return receiverAddress; }
  public String getCarrierName() { return carrierName; }
  public String getTrackingNo() { return trackingNo; }
  public String getStatus() { return status; }
  public LocalDateTime getDeliveredAt() { return deliveredAt; }
}
