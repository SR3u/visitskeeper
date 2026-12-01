package sr3u.showvisitskeeper;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import sr3u.showvisitskeeper.config.ProductionDatabaseSafetyPostProcessor;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ProductionDatabaseSafetyPostProcessorTests {

    private final ProductionDatabaseSafetyPostProcessor processor = new ProductionDatabaseSafetyPostProcessor();

    @Test
    void overridesCreateDropForPersistentDatabase() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.datasource.url", "jdbc:postgresql://localhost:5432/visits")
                .withProperty("spring.jpa.hibernate.ddl-auto", "create-drop");

        processor.postProcessEnvironment(environment, null);

        assertEquals("none", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
    }

    @Test
    void overridesHibernateSpecificCreateForPersistentDatabase() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.datasource.url", "jdbc:postgresql://localhost:5432/visits")
                .withProperty("spring.jpa.properties.hibernate.hbm2ddl.auto", "create");

        processor.postProcessEnvironment(environment, null);

        assertEquals("none", environment.getProperty("spring.jpa.properties.hibernate.hbm2ddl.auto"));
    }

    @Test
    void overridesDestructiveDdlConfiguredViaHikariJdbcUrl() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.datasource.hikari.jdbc-url", "jdbc:postgresql://localhost:5432/visits")
                .withProperty("spring.jpa.hibernate.ddl-auto", "create-drop");

        processor.postProcessEnvironment(environment, null);

        assertEquals("none", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
    }

    @Test
    void keepsDestructiveDdlForInMemoryDatabase() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.datasource.url", "jdbc:h2:mem:testdb")
                .withProperty("spring.jpa.hibernate.ddl-auto", "create-drop");

        processor.postProcessEnvironment(environment, null);

        assertEquals("create-drop", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
    }

    @Test
    void keepsDestructiveDdlWhenUrlIsNotConfigured() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.jpa.hibernate.ddl-auto", "create-drop");

        processor.postProcessEnvironment(environment, null);

        assertEquals("create-drop", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
    }

    @Test
    void leavesNonDestructiveDdlUntouched() {
        MockEnvironment environment = new MockEnvironment()
                .withProperty("spring.datasource.url", "jdbc:postgresql://localhost:5432/visits")
                .withProperty("spring.jpa.hibernate.ddl-auto", "validate");

        processor.postProcessEnvironment(environment, null);

        assertEquals("validate", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
    }
}
