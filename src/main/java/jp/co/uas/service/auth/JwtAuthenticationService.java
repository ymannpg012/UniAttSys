
package jp.co.uas.service.auth;

import java.util.Date;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import jp.co.uas.configuration.jwt.JwtProperties;
import jp.co.uas.model.auth.LoginRequestObject;
import jp.co.uas.model.auth.LoginResponseObject;
import jp.co.uas.service.jwt.JwtService;

@Service
public class JwtAuthenticationService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;

    public JwtAuthenticationService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            JwtProperties jwtProperties
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
    }

    public LoginResponseObject authenticate(LoginRequestObject request) {

        // 1. Create an unauthenticated authentication request.
        Authentication authentication =
                UsernamePasswordAuthenticationToken.unauthenticated(
                        request.username(),
                        request.password()
                );

        // 2. Authenticate the submitted credentials.
        Authentication authenticated =
                authenticationManager.authenticate(authentication);

        // 3. Generate a JWT for the authenticated principal.
        String accessToken =
                jwtService.generateAccessToken(
                        (org.springframework.security.core.userdetails.UserDetails)
                                authenticated.getPrincipal()
                );

        // 4. Calculate the token's configured lifetime.
        long expiresIn =
                jwtProperties.accessTokenTtl().toSeconds();

        // 5. Return the authentication response.
        return new LoginResponseObject(
                accessToken,
                "Bearer",
                expiresIn
        );
    }
}
