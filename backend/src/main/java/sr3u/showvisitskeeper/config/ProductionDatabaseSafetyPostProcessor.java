package sr3u.showvisitskeeper.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import sr3u.showvisitskeeper.util.DatabaseUrls;

import java.util.Map;

/**
 * Защита постоянной базы (прод — PostgreSQL) от пересоздания схемы при старте.
 *
 * <p>Spring Boot по умолчанию использует {@code ddl-auto=create-drop} только для встроенных
 * in-memory баз, а для PostgreSQL — {@code none}. Но если во внешнем конфиге
 * ({@code /media/config/application.properties}) явно задан {@code create} или
 * {@code create-drop}, Hibernate удалит все данные. Для не-in-memory базы такой режим
 * принудительно заменяется на {@code none}.</p>
 */
@Order(Ordered.HIGHEST_PRECEDENCE + 100)
public class ProductionDatabaseSafetyPostProcessor implements EnvironmentPostProcessor {

    static final String DDL_AUTO = "spring.jpa.hibernate.ddl-auto";
    static final String HIBERNATE_DDL_AUTO = "spring.jpa.properties.hibernate.hbm2ddl.auto";

    private static final Logger log = LoggerFactory.getLogger(ProductionDatabaseSafetyPostProcessor.class);

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String url = environment.getProperty("spring.datasource.url");
        if (url == null) {
            url = environment.getProperty("spring.datasource.hikari.jdbc-url");
        }
        // Если URL не задан явно, приложение использует H2 in-memory по умолчанию — трогать нечего.
        if (url == null || DatabaseUrls.isInMemory(url)) {
            return;
        }
        forceNoneIfDestructive(environment, url, DDL_AUTO);
        forceNoneIfDestructive(environment, url, HIBERNATE_DDL_AUTO);
    }

    private void forceNoneIfDestructive(ConfigurableEnvironment environment, String url, String property) {
        String value = environment.getProperty(property);
        if (!isDestructive(value)) {
            return;
        }
        environment.getPropertySources().addFirst(
                new MapPropertySource("productionDatabaseSafety:" + property, Map.of(property, "none")));
        log.warn("Persistent database ({}) detected: '{}={}' overridden to 'none' to prevent data loss",
                DatabaseUrls.kind(url), property, value);
    }

    static boolean isDestructive(String ddlAuto) {
        return "create".equalsIgnoreCase(ddlAuto) || "create-drop".equalsIgnoreCase(ddlAuto);
    }
}
