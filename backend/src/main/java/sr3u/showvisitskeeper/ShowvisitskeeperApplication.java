package sr3u.showvisitskeeper;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.ServletComponentScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ServletComponentScan
@EnableScheduling
public class ShowvisitskeeperApplication {



    public static void main(String[] args) throws Exception {
		SpringApplication.run(ShowvisitskeeperApplication.class, args);
	}

}
