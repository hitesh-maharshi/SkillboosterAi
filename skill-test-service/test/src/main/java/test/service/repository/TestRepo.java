package test.service.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import test.service.pojo.TestPojo;

public interface TestRepo extends JpaRepository<TestPojo, Long> {

    TestPojo findByTestId(Long testId);
}
