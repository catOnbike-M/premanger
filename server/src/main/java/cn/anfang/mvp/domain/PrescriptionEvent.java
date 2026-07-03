package cn.anfang.mvp.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "prescription_events")
public class PrescriptionEvent {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Enumerated(EnumType.STRING) private PrescriptionStatus fromStatus;
  @Enumerated(EnumType.STRING) private PrescriptionStatus toStatus;
  private String eventType;
  private String operatorName;
  private String operatorRole;
  private String remark;
  private LocalDateTime eventTime;

  protected PrescriptionEvent() {}
  public PrescriptionEvent(PrescriptionStatus fromStatus, PrescriptionStatus toStatus, String eventType, String operatorName, String operatorRole, String remark, LocalDateTime eventTime) {
    this.fromStatus = fromStatus; this.toStatus = toStatus; this.eventType = eventType; this.operatorName = operatorName;
    this.operatorRole = operatorRole; this.remark = remark; this.eventTime = eventTime;
  }
  public Long getId() { return id; }
  public PrescriptionStatus getFromStatus() { return fromStatus; }
  public PrescriptionStatus getToStatus() { return toStatus; }
  public String getEventType() { return eventType; }
  public String getOperatorName() { return operatorName; }
  public String getOperatorRole() { return operatorRole; }
  public String getRemark() { return remark; }
  public LocalDateTime getEventTime() { return eventTime; }
}
