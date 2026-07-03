package cn.anfang.mvp.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "prescription_items")
public class PrescriptionItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String drugName;
  private String specification;
  private Integer quantity;
  private String unit;
  private String dosage;
  private String frequency;
  private String administration;
  private BigDecimal amount;

  protected PrescriptionItem() {}
  public PrescriptionItem(String drugName, String specification, int quantity, String unit, String dosage, String frequency, String administration, BigDecimal amount) {
    this.drugName = drugName; this.specification = specification; this.quantity = quantity; this.unit = unit;
    this.dosage = dosage; this.frequency = frequency; this.administration = administration; this.amount = amount;
  }
  public Long getId() { return id; }
  public String getDrugName() { return drugName; }
  public String getSpecification() { return specification; }
  public Integer getQuantity() { return quantity; }
  public String getUnit() { return unit; }
  public String getDosage() { return dosage; }
  public String getFrequency() { return frequency; }
  public String getAdministration() { return administration; }
  public BigDecimal getAmount() { return amount; }
}
