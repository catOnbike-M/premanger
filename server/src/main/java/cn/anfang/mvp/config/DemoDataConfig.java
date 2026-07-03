package cn.anfang.mvp.config;

import cn.anfang.mvp.domain.*;
import cn.anfang.mvp.repository.PrescriptionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Configuration
public class DemoDataConfig {
  @Bean CommandLineRunner demoData(PrescriptionRepository repository) {
    return args -> {
      Prescription active = prescription("RX2026070200186", "上海市第一人民医院", "心内科", "王建国", "高血压", "86.40", LocalDateTime.now().minusHours(2));
      active.addItem(new PrescriptionItem("苯磺酸氨氯地平片", "5mg × 14片", 1, "盒", "每次1片", "每日1次", "口服", new BigDecimal("36.40")));
      active.addItem(new PrescriptionItem("阿托伐他汀钙片", "20mg × 7片", 1, "盒", "每次1片", "每晚1次", "口服", new BigDecimal("50.00")));
      active.addInitialEvent("王建国医生已开具处方");
      active.transition(PrescriptionStatus.REVIEW_APPROVED,"APPROVE","赵倩","PHARMACIST","处方审核通过");
      active.transition(PrescriptionStatus.DISPENSING,"START_DISPENSING","国大药房（虹口店）","PHARMACY","药房开始调剂");
      active.transition(PrescriptionStatus.READY_FOR_DELIVERY,"COMPLETE_DISPENSING","周药师","PHARMACY","调剂复核完成");
      active.getDelivery().ship("顺丰医药配送", "SF143826719");
      active.transition(PrescriptionStatus.DELIVERING,"SHIP","国大药房（虹口店）","PHARMACY","药品已出库配送");
      repository.save(active);

      Prescription pending = prescription("RX2026070200185", "瑞金医院", "呼吸科", "陈晓", "支气管哮喘", "45.60", LocalDateTime.now().minusMinutes(38));
      pending.addItem(new PrescriptionItem("孟鲁司特钠片", "10mg × 5片", 1, "盒", "每次1片", "每晚1次", "口服", new BigDecimal("45.60")));
      pending.addInitialEvent("陈晓医生已开具处方"); repository.save(pending);

      Prescription completed = prescription("RX2026061800742", "上海市第一人民医院", "内分泌科", "李敏", "2型糖尿病", "128.00", LocalDateTime.now().minusDays(14));
      completed.addItem(new PrescriptionItem("盐酸二甲双胍缓释片", "0.5g × 30片", 2, "盒", "每次1片", "每日2次", "口服", new BigDecimal("128.00")));
      completed.addInitialEvent("李敏医生已开具处方");
      completed.transition(PrescriptionStatus.REVIEW_APPROVED,"APPROVE","赵倩","PHARMACIST","处方审核通过"); completed.transition(PrescriptionStatus.DISPENSING,"START_DISPENSING","国大药房","PHARMACY","开始调剂"); completed.transition(PrescriptionStatus.READY_FOR_DELIVERY,"COMPLETE_DISPENSING","周药师","PHARMACY","调剂完成"); completed.getDelivery().ship("顺丰医药配送","SF138266201"); completed.transition(PrescriptionStatus.DELIVERING,"SHIP","国大药房","PHARMACY","已出库"); completed.getDelivery().sign(); completed.transition(PrescriptionStatus.SIGNED,"SIGN","张先生","PATIENT","患者签收"); completed.transition(PrescriptionStatus.COMPLETED,"AUTO_COMPLETE","系统","SYSTEM","流转完成"); repository.save(completed);
    };
  }
  private Prescription prescription(String no, String hospital, String dept, String doctor, String diagnosis, String amount, LocalDateTime time) {
    return new Prescription(no,"PAT-001","张明远","13812346028",hospital,dept,doctor,"电子处方",diagnosis,new BigDecimal(amount),time);
  }
}
