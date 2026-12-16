package ec.com.smx.bkp.controller;

import static org.mockito.Mockito.mockStatic;

import ec.com.smx.bkp.BkpRootSpringBootApplication;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.MockedStatic;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.junit.jupiter.SpringExtension;

@ExtendWith(SpringExtension.class)
@ActiveProfiles("CONSOLA")

@SpringBootTest(properties = {"SFTP_PRIVATE_KEY=", "SFTP_HOST=localhost", "SFTP_USER=user"})

class BkpRootSpringBootApplicationTest {


    @Test
    @Order(1)
    void contextLoads() {
    }

    @Test
    @Order(2)
    void mainDelegatesArgumentsToSpringApplication() {
        String[] args = {"arg1", "arg2"};
        try (MockedStatic<SpringApplication> spring = mockStatic(SpringApplication.class)) {
            BkpRootSpringBootApplication.main(args);
            spring.verify(() -> SpringApplication.run(BkpRootSpringBootApplication.class, args));
        }
    }

}
