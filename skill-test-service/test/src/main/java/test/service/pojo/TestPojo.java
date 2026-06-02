package test.service.pojo;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name="test_pojo")
public class TestPojo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long testId;

    @Column
    private Long userId;

    @Column
    private String topic;

    @Column
    private String path;

    @Column
    private int score;
}
