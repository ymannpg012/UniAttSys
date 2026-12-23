package jp.co.uas.configuration.jwt;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "uas.jwt")
public record JwtProperties(String issuer, String secretBase64, Duration accessTokenTtl) {}
