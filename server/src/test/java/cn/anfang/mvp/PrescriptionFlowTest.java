package cn.anfang.mvp;

import cn.anfang.mvp.api.ApiModels.ActionRequest;
import cn.anfang.mvp.api.ApiModels.PrescriptionResponse;
import cn.anfang.mvp.repository.PrescriptionRepository;
import cn.anfang.mvp.service.PrescriptionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@Transactional
class PrescriptionFlowTest {
  @Autowired PrescriptionService service;
  @Autowired PrescriptionRepository repository;

  @Test
  void completesFullPrescriptionFlowAndRecordsEveryEvent() {
    Long id = repository.findByPrescriptionNo("RX2026070200185").orElseThrow().getId();
    PrescriptionResponse current = service.get(id);
    current = act(id, "APPROVE", current.version(), null, null);
    assertThat(current.status()).isEqualTo("REVIEW_APPROVED");
    current = act(id, "START_DISPENSING", current.version(), null, null);
    current = act(id, "COMPLETE_DISPENSING", current.version(), null, null);
    current = act(id, "SHIP", current.version(), "顺丰医药配送", "SF-TEST-001");
    current = act(id, "SIGN", current.version(), null, null);

    assertThat(current.status()).isEqualTo("COMPLETED");
    assertThat(current.delivery().status()).isEqualTo("已签收");
    assertThat(current.events()).extracting(e -> e.eventType())
      .containsExactly("PRESCRIBED", "APPROVE", "START_DISPENSING", "COMPLETE_DISPENSING", "SHIP", "SIGN", "AUTO_COMPLETE");
  }

  @Test
  void rejectsIllegalStateTransition() {
    Long id = repository.findByPrescriptionNo("RX2026070200185").orElseThrow().getId();
    assertThatThrownBy(() -> act(id, "SHIP", 0L, "顺丰", "SF-1"))
      .isInstanceOf(IllegalStateException.class)
      .hasMessageContaining("不允许执行操作");
  }

  private PrescriptionResponse act(Long id, String action, Long version, String carrier, String trackingNo) {
    return service.act(id, new ActionRequest(action, null, version, carrier, trackingNo), "测试用户", "ADMIN");
  }
}
