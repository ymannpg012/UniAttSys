
package jp.co.uas.service.jwt;

import java.time.Instant;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import jp.co.uas.configuration.jwt.JwtProperties;

@Service
public class JwtService {

    private final JwtProperties jwtProperties;
    private final SecretKey signingKey;
    private final JwtParser jwtParser;

    public JwtService(JwtProperties jwtProperties) {

        this.jwtProperties = jwtProperties;

        byte[] keyBytes =
                Decoders.BASE64.decode(jwtProperties.secretBase64());

        this.signingKey = Keys.hmacShaKeyFor(keyBytes);

        this.jwtParser = Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(jwtProperties.issuer())
                .build();
    }

    // Generates an access token for an authenticated user.
    public String generateAccessToken(UserDetails userDetails) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(userDetails.getUsername())
                .issuer(jwtProperties.issuer())
                .issuedAt(Date.from(now))
                .expiration(Date.from(
                        now.plus(jwtProperties.accessTokenTtl())
                ))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    // Extracts all claims from a signed JWT.
    public Claims extractClaims(String token) {

        return jwtParser.parseSignedClaims(token)
                .getPayload();
    }

    // Extracts the subject (username) from the JWT.
    public String extractUsername(String token) {

        return extractClaims(token).getSubject();
    }

    // Validates the JWT against the authenticated user's details.
    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {

        try {

            Claims claims = extractClaims(token);

            return claims.getSubject().equals(
                    userDetails.getUsername()
            );

        } catch (JwtException | IllegalArgumentException exception) {

            return false;

        }
    }
}
